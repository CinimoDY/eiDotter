import React from 'react';
import { renderToString } from 'react-dom/server';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FeedbackError, FeedbackForm, type FeedbackFormProps } from './FeedbackForm';

const LINE = 'Something wrong or missing? Tell me.';
const line = () => screen.getByRole('button', { name: LINE });
const message = () => screen.getByRole('textbox', { name: /Your message/ });
const mail = () => screen.getByRole('textbox', { name: /Mail/ });
const send = () => screen.getByRole('button', { name: 'Send' });

const setup = (props: Partial<FeedbackFormProps> = {}) => {
  const onSend = jest.fn<Promise<string>, Parameters<FeedbackFormProps['onSend']>>(async () => 'F-ABC234');
  render(<FeedbackForm onSend={onSend} {...props} />);
  return { onSend, user: userEvent.setup() };
};

describe('FeedbackForm', () => {
  it('is one line until it is opened', async () => {
    const { user } = setup();
    expect(screen.queryByRole('form')).not.toBeInTheDocument();
    expect(line()).toHaveAttribute('aria-expanded', 'false');
    await user.click(line());
    expect(line()).toHaveAttribute('aria-expanded', 'true');
    expect(document.getElementById(line().getAttribute('aria-controls')!)).toBe(screen.getByRole('form'));
    expect(screen.getAllByRole('radio')).toHaveLength(3);
    expect(screen.getByRole('radio', { name: 'Other' })).toBeChecked();
  });

  it('sends with the keyboard alone, then thanks and shows the reference', async () => {
    const { user, onSend } = setup();
    await user.tab();
    await user.keyboard('{Enter}');
    await user.tab();
    await user.keyboard('  The map does not open.  ');
    await user.tab();
    await user.keyboard('{ArrowLeft}');
    await user.tab();
    await user.keyboard('anna@mail.example');
    await user.tab();
    expect(send()).toHaveFocus();
    await user.keyboard('{Enter}');
    const thanks = await screen.findByRole('status');
    expect(thanks).toHaveTextContent('Thanks, I read every message.Your reference: F-ABC234');
    expect(thanks).toHaveFocus();
    expect(onSend.mock.calls[0][0]).toEqual({
      message: 'The map does not open.', kind: 'problem', mail: 'anna@mail.example', website: '', elapsed: expect.any(Number),
    });
    expect(screen.queryByRole('form')).not.toBeInTheDocument();
  });

  it('leaves the mail out when there is none', async () => {
    const { user, onSend } = setup({ defaultOpen: true });
    await user.type(message(), 'Hello');
    await user.click(send());
    await screen.findByRole('status');
    expect(onSend.mock.calls[0][0]).not.toHaveProperty('mail');
  });

  it('names a missing message and a wrong mail at the field, and sends nothing', async () => {
    const { user, onSend } = setup({ defaultOpen: true });
    await user.type(message(), '   ');
    await user.click(send());
    expect(screen.getByText('Please write a message.')).toBeInTheDocument();
    expect(message()).toHaveFocus();
    await user.type(message(), 'Hello');
    await user.type(mail(), 'anna@');
    await user.click(send());
    expect(screen.queryByText('Please write a message.')).not.toBeInTheDocument();
    expect(screen.getByText('This mail address is not complete.')).toBeInTheDocument();
    expect(mail()).toHaveFocus();
    expect(onSend).not.toHaveBeenCalled();
  });

  it.each([
    [new FeedbackError('too-fast'), /very quick/],
    [new FeedbackError('too-often'), /Too many messages/],
    [new FeedbackError('unknown'), /was not sent/],
    [new FeedbackError('constructor'), /was not sent/],
    [new Error('offline'), /was not sent/],
  ])('says so and keeps the text when sending fails: %s', async (reason, words) => {
    const onSend = jest.fn().mockRejectedValueOnce(reason).mockResolvedValueOnce('F-2');
    const { user } = setup({ defaultOpen: true, onSend });
    await user.type(message(), 'Hello');
    await user.click(send());
    expect(await screen.findByText(words)).toHaveAttribute('role', 'alert');
    expect(message()).toHaveValue('Hello');
    expect(send()).toHaveFocus();
    await user.click(send());
    expect(await screen.findByRole('status')).toHaveTextContent('F-2');
  });

  it('empties the hidden field after a refusal for it', async () => {
    const onSend = jest.fn().mockRejectedValueOnce(new FeedbackError('looks-automatic')).mockResolvedValueOnce('F-2');
    const { user } = setup({ defaultOpen: true, onSend });
    const hidden = document.querySelector<HTMLInputElement>('input[name="website"]')!;
    expect(hidden).toHaveAttribute('tabindex', '-1');
    fireEvent.change(hidden, { target: { value: 'https://example.com' } });
    await user.type(message(), 'Hello');
    await user.click(send());
    await screen.findByText(/hidden field/);
    await user.click(send());
    await screen.findByRole('status');
    expect(onSend.mock.calls.map(([entry]) => entry.website)).toEqual(['https://example.com', '']);
  });

  it('sends once, however often it is pressed', async () => {
    let answer!: (reference: string) => void;
    const onSend = jest.fn(() => new Promise<string>((done) => { answer = done; }));
    const { user } = setup({ defaultOpen: true, onSend });
    await user.type(message(), 'Hello');
    await user.click(send());
    const busy = screen.getByRole('button', { name: 'Sending…' });
    expect(busy).toHaveFocus();
    await user.click(busy);
    expect(onSend).toHaveBeenCalledTimes(1);
    await act(async () => answer('F-1'));
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('counts no answer in time as failed, and stops the request', async () => {
    let signal!: AbortSignal;
    const { user } = setup({ defaultOpen: true, timeout: 20, onSend: (_, s) => { signal = s; return new Promise(() => {}); } });
    await user.type(message(), 'Hello');
    await user.click(send());
    expect(await screen.findByText(/was not sent/)).toBeInTheDocument();
    expect(signal.aborted).toBe(true);
    expect(message()).toHaveValue('Hello');
  });

  it('stops the request when it leaves the page', async () => {
    let signal!: AbortSignal;
    const { unmount } = render(<FeedbackForm defaultOpen onSend={(_, s) => { signal = s; return new Promise(() => {}); }} />);
    fireEvent.change(message(), { target: { value: 'Hello' } });
    fireEvent.submit(screen.getByRole('form'));
    await waitFor(() => expect(signal).toBeDefined());
    unmount();
    expect(signal.aborted).toBe(true);
  });

  it('keeps the text when it is closed and opened again', async () => {
    const { user } = setup({ defaultOpen: true });
    await user.type(message(), 'Hello');
    await user.click(line());
    expect(screen.queryByRole('form')).not.toBeInTheDocument();
    await user.click(line());
    expect(message()).toHaveValue('Hello');
  });

  it('renders on the server', () => {
    expect(renderToString(<FeedbackForm onSend={async () => ''} />)).toContain(LINE);
  });
});
