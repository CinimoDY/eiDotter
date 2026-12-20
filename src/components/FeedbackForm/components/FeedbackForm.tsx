'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { Button as AriaButton, Label as AriaLabel, Radio, RadioGroup } from 'react-aria-components';
import { cn } from '../../../utils/cn';
import { Button } from '../../Button';
import { Input } from '../../Input';
import { Textarea } from '../../Textarea';
import './FeedbackForm.css';

export type FeedbackKind = 'idea' | 'problem' | 'other';

const KINDS: FeedbackKind[] = ['idea', 'problem', 'other'];
const MAX_MESSAGE = 4000;
const MAX_MAIL = 254;

/** What the form hands to `onSend`. The site adds what it knows: project, page, version. */
export interface FeedbackEntry {
  message: string;
  kind: FeedbackKind;
  /** Only when the person gave one. */
  mail?: string;
  /** The field people cannot see. Filled means: probably a program. */
  website: string;
  /** Milliseconds between opening the form and sending it. */
  elapsed: number;
}

/** Throw it in `onSend` to show the matching text of `labels.errors`. */
export class FeedbackError extends Error {
  readonly code: string;

  constructor(code: string) {
    super(code);
    this.name = 'FeedbackError';
    this.code = code;
  }
}

export interface FeedbackFormLabels {
  /** The line that opens the form. */
  open: string;
  message: string;
  /** Name of the three choices, for screen readers. */
  kind: string;
  kinds: Record<FeedbackKind, string>;
  mail: string;
  send: string;
  sending: string;
  /** Shown instead of the form once the message has arrived. */
  thanks: string;
  reference: (reference: string) => string;
  messageMissing: string;
  mailInvalid: string;
  /** Name of the field people cannot see. */
  leaveEmpty: string;
  /** Shown when sending fails, unless `errors` has a text for the code. */
  failed: string;
  /** Texts by `FeedbackError` code. */
  errors: Record<string, string>;
}

export const FEEDBACK_DEFAULT_LABELS: FeedbackFormLabels = {
  open: 'Something wrong or missing? Tell me.',
  message: 'Your message',
  kind: 'Kind of message',
  kinds: { idea: 'Idea', problem: 'Problem', other: 'Other' },
  mail: 'Mail (only for a reply)',
  send: 'Send',
  sending: 'Sending…',
  thanks: 'Thanks, I read every message.',
  reference: (reference) => `Your reference: ${reference}`,
  messageMissing: 'Please write a message.',
  mailInvalid: 'This mail address is not complete.',
  leaveEmpty: 'Leave this field empty',
  failed: 'Your message was not sent. It is still here. Please try again later.',
  errors: {
    'too-fast': 'That was very quick. Please press Send again.',
    'too-often': 'Too many messages in a short time. Please try again in a minute.',
    'looks-automatic': 'A hidden field was filled in, perhaps by your browser. Please press Send again.',
  },
};

export interface FeedbackFormProps {
  /**
   * Sends the message and resolves to its reference. Reject to show an error;
   * a `FeedbackError` picks the text. The signal aborts after `timeout`.
   */
  onSend: (feedback: FeedbackEntry, signal: AbortSignal) => Promise<string>;
  /** Milliseconds to wait for an answer before it counts as failed. Default 15000. */
  timeout?: number;
  /** Open on first render. */
  defaultOpen?: boolean;
  /** Texts, to translate; missing keys keep the English default. */
  labels?: Partial<FeedbackFormLabels>;
  /** Extra classes on the root. */
  className?: string;
}

/**
 * One quiet line that opens a small form: a message, its kind and an optional
 * mail address. It sends nothing by itself; `onSend` does. If sending fails,
 * it says so and keeps the text. Made for the end of a page, e.g. as children
 * of `Footer`.
 */
export const FeedbackForm: React.FC<FeedbackFormProps> = ({
  onSend,
  timeout = 15_000,
  defaultOpen = false,
  labels,
  className,
}) => {
  const text = {
    ...FEEDBACK_DEFAULT_LABELS,
    ...labels,
    errors: { ...FEEDBACK_DEFAULT_LABELS.errors, ...labels?.errors },
  };
  const formId = useId();
  const [open, setOpen] = useState(defaultOpen);
  const [message, setMessage] = useState('');
  const [kind, setKind] = useState<FeedbackKind>('other');
  const [mail, setMail] = useState('');
  const [website, setWebsite] = useState('');
  const [invalid, setInvalid] = useState<{ message?: boolean; mail?: boolean }>({});
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [reference, setReference] = useState<string>();
  const openedAt = useRef<number>(undefined); // On the clock of event.timeStamp
  const running = useRef<AbortController>(undefined);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const mailRef = useRef<HTMLInputElement>(null);
  const thanksRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) openedAt.current ??= performance.now();
  }, [open]);
  useEffect(() => () => running.current?.abort(), []);
  // The form is gone then, and the focus was in it.
  useEffect(() => {
    if (reference !== undefined) thanksRef.current?.focus();
  }, [reference]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (running.current) return;
    const words = message.trim();
    const address = mail.trim();
    const wrong = { message: !words, mail: address !== '' && !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(address) };
    setInvalid(wrong);
    setError('');
    if (wrong.message || wrong.mail) {
      (wrong.message ? messageRef : mailRef).current?.focus();
      return;
    }

    const elapsed = Math.max(0, Math.round(event.timeStamp - (openedAt.current ?? event.timeStamp)));
    const controller = new AbortController();
    running.current = controller;
    setSending(true);
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const answer = await Promise.race([
        onSend(
          { message: words, kind, ...(address && { mail: address }), website, elapsed },
          controller.signal,
        ),
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => {
            reject(new FeedbackError('timeout'));
            controller.abort();
          }, timeout);
        }),
      ]);
      setReference(answer);
    } catch (reason) {
      const code = reason instanceof FeedbackError ? reason.code : '';
      // A browser may have filled it, and the person cannot see it to empty it.
      if (code === 'looks-automatic') setWebsite('');
      setError(Object.prototype.hasOwnProperty.call(text.errors, code) ? text.errors[code] : text.failed);
    } finally {
      clearTimeout(timer);
      running.current = undefined;
      setSending(false);
    }
  };

  if (reference !== undefined) {
    return (
      <div ref={thanksRef} tabIndex={-1} role="status" className={cn('eidotter-feedback', 'eidotter-feedback__thanks', className)}>
        <p className="m-0">{text.thanks}</p>
        {reference && <p className="m-0 text-dos-text-muted">{text.reference(reference)}</p>}
      </div>
    );
  }

  return (
    <div className={cn('eidotter-feedback', className)}>
      <AriaButton
        className="eidotter-feedback__open"
        aria-expanded={open}
        aria-controls={open ? formId : undefined}
        onPress={() => setOpen(!open)}
      >
        {text.open}
      </AriaButton>
      {open && (
        <form id={formId} className="eidotter-feedback__form" noValidate aria-label={text.open} onSubmit={submit}>
          <Textarea
            ref={messageRef}
            label={text.message}
            value={message}
            onChange={setMessage}
            maxLength={MAX_MESSAGE}
            isRequired
            readOnly={sending}
            variant={invalid.message ? 'error' : 'default'}
            errorMessage={text.messageMissing}
          />
          <RadioGroup
            value={kind}
            onChange={(next) => setKind(next as FeedbackKind)}
            isReadOnly={sending}
            orientation="horizontal"
            className="eidotter-feedback__kinds"
          >
            <AriaLabel className="sr-only">{text.kind}</AriaLabel>
            {KINDS.map((value) => (
              <Radio key={value} value={value} className="eidotter-feedback__kind">
                {({ isSelected }) => (
                  <>
                    <span className="eidotter-feedback__mark" aria-hidden="true">{isSelected ? '(•)' : '( )'}</span>
                    {text.kinds[value]}
                  </>
                )}
              </Radio>
            ))}
          </RadioGroup>
          <Input
            ref={mailRef}
            label={text.mail}
            type="email"
            autoComplete="email"
            maxLength={MAX_MAIL}
            value={mail}
            onChange={(event) => setMail(event.target.value)}
            readOnly={sending}
            variant={invalid.mail ? 'error' : 'default'}
            errorMessage={text.mailInvalid}
          />
          <div className="sr-only" aria-hidden="true">
            <label>
              {text.leaveEmpty}
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(event) => setWebsite(event.target.value)}
              />
            </label>
          </div>
          <p role="alert" className="eidotter-feedback__error text-dos-text-error">{error}</p>
          {/* Not disabled while sending: a disabled button loses the focus. */}
          <Button type="submit" className="eidotter-feedback__send">{sending ? text.sending : text.send}</Button>
        </form>
      )}
    </div>
  );
};
