import React, { useEffect, useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Notification, NotificationStack } from './Notification';
import { MIN_ACTION_TIMEOUT_MS } from './noticeTimer';
import { NotificationHost } from './NotificationHost';
import { createNotificationStore } from './notificationStore';
import { Button } from '../../Button';
import { Modal } from '../../Modal';
// Story helper (fixed-width frame); it also loads the note and row styles.
import { Frame } from '../../../fixtures/storyLayout';
import './Notification.demo.css';

const meta = {
  id: 'components-notification',
  title: 'Status/Notification',
  component: Notification,
  parameters: {
    layout: 'centered',
    backgrounds: {
      default: 'dos',
      values: [
        { name: 'dos', value: '#000000' },
      ],
    },
    docs: {
      description: {
        component:
          'One `action` (an eiDotter Button, typically Undo) stays: no timer by default ' +
          `(\`persist\` defaults to true with an action). A caller timeout (\`persist={false}\`) is never shorter ` +
          `than ${MIN_ACTION_TIMEOUT_MS / 1000} s, pauses while the pointer is on the notice or focus is in it, and ` +
          'never fires while the action has focus. Dismiss is a text button. The action runs once; then the notice ' +
          'shows `confirmation` ("Restored") or closes. The notice never takes focus. `NotificationStack` is a ' +
          'minimal region for order and announcement. Without an action, the notice is unchanged, glow and ' +
          'timer included.',
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    type: {
      control: 'select',
      options: ['primary', 'gray', 'success', 'warning', 'error'],
    },
    title: { control: 'text' },
    children: { control: 'text' },
    showIcon: { control: 'boolean' },
    progress: { control: { type: 'range', min: 0, max: 100 } },
    progressLabel: { control: 'text' },
    duration: { control: 'number' },
    onClose: { action: 'close clicked' },
  },
} satisfies Meta<typeof Notification>;

export default meta;
type Story = StoryObj<typeof Notification>;

export const Default: Story = {
  args: {
    type: 'primary',
    title: "We've just released a new update!",
    children: 'Check out the all new dashboard view. Pages and exports now load faster.',
    actions: [
      { label: 'Dismiss', onClick: () => {} },
      { label: 'View changes', onClick: () => {} },
    ],
  },
};

export const WithCloseButton: Story = {
  args: {
    ...Default.args,
    onClose: () => {},
  },
};

export const ErrorType: Story = {
  args: {
    type: 'error',
    title: 'This project has been unpublished',
    children: 'Please contact the owner to restore access.',
    actions: [
      { label: 'Dismiss', onClick: () => {} },
      { label: 'Contact owner', onClick: () => {} },
    ],
    onClose: () => {},
  },
};

export const SuccessType: Story = {
  args: {
    type: 'success',
    title: 'Successfully updated profile',
    children: 'Your changes have been saved.',
    actions: [
      { label: 'Dismiss', onClick: () => {} },
      { label: 'View profile', onClick: () => {} },
    ],
  },
};

export const AllTypes: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <Notification type="primary" title="Primary" onClose={() => {}}>
        System update available.
      </Notification>
      <Notification type="gray" title="Gray" onClose={() => {}}>
        No new notifications.
      </Notification>
      <Notification type="success" title="Success" onClose={() => {}}>
        Configuration saved successfully.
      </Notification>
      <Notification type="warning" title="Warning" onClose={() => {}}>
        Disk space running low.
      </Notification>
      <Notification type="error" title="Error" onClose={() => {}}>
        Fatal error: Sector not found.
      </Notification>
    </div>
  ),
};

export const NoIcon: Story = {
  args: {
    showIcon: false,
    title: 'Updates have been made to your profile',
    children: 'Your recent changes are now live.',
    actions: [
      { label: 'Dismiss', onClick: () => {} },
      { label: 'View changes', onClick: () => {} },
    ],
    onClose: () => {},
  },
};

export const WithProgress: Story = {
  args: {
    type: 'primary',
    title: "Uploading 'website-FINAL06.fig'",
    children: 'Please wait while we upload your file.',
    progress: 60,
    progressLabel: '60% uploaded...',
    actions: [
      { label: 'Cancel', onClick: () => {} },
      { label: 'Upload another', onClick: () => {} },
    ],
    onClose: () => {},
  },
};

export const MobileLayout: Story = {
  name: 'Mobile Layout (narrow container)',
  render: () => (
    <div style={{ maxWidth: '343px' }}>
      <Notification
        type="warning"
        title="Just to let you know"
        actions={[
          { label: 'Dismiss', onClick: () => {} },
          { label: 'Learn more', onClick: () => {} },
        ]}
        onClose={() => {}}
      >
        Disk space running low on C:\. Consider cleaning up.
      </Notification>
    </div>
  ),
};

// ---------------------------------------------------------------------------
// An Undo that stays: action, persist, confirmation, NotificationStack
// ---------------------------------------------------------------------------

// Sample content: invented entries, no real data.

const block: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: 'var(--spacing-6, 24px)',
  maxWidth: '60rem',
};
const col: React.CSSProperties = { display: 'grid', gap: 'var(--spacing-3, 12px)', justifyItems: 'start' };
const readoutStyle: React.CSSProperties = {
  margin: 0,
  fontVariantNumeric: 'tabular-nums',
  color: 'var(--color-semantic-text-primary)',
};

/**
 * Story helper: shows the remaining time of the notice inside `children`, read
 * from the notice's data-timer attributes. The component itself shows no
 * countdown.
 */
function TimerReadout({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [text, setText] = useState('–');
  useEffect(() => {
    const id = window.setInterval(() => {
      const el = ref.current?.querySelector<HTMLElement>('[data-timer]');
      if (!el) {
        setText(ref.current?.querySelector('.eidotter-notification') ? 'no timer' : 'removed');
        return;
      }
      const state = el.dataset.timer;
      const ms =
        state === 'running' && el.dataset.timerEndsAt
          ? Math.max(0, Number(el.dataset.timerEndsAt) - Date.now())
          : Number(el.dataset.timerRemaining);
      setText(`${(ms / 1000).toFixed(1)} s left · ${state === 'paused' ? 'PAUSED' : 'running'}`);
    }, 100);
    return () => window.clearInterval(id);
  }, []);
  return (
    <div style={col}>
      <p style={readoutStyle} data-testid="timer-readout">
        Timer (story readout): {text}
      </p>
      <div ref={ref} style={{ width: '100%', maxWidth: 400 }}>
        {children}
      </div>
    </div>
  );
}

/** A notice that can be shown again after it closes. */
function Replay({
  render,
  againLabel = 'Show again',
}: {
  render: (close: () => void) => React.ReactNode;
  againLabel?: string;
}) {
  const [key, setKey] = useState(0);
  const [open, setOpen] = useState(true);
  return (
    <div style={col}>
      {open ? (
        <React.Fragment key={key}>{render(() => setOpen(false))}</React.Fragment>
      ) : (
        <p className="story-note">(removed)</p>
      )}
      <Button
        variant="secondary"
        size="sm"
        onPress={() => {
          setKey((k) => k + 1);
          setOpen(true);
        }}
      >
        {againLabel}
      </Button>
    </div>
  );
}

function UndoLog({ entries }: { entries: string[] }) {
  return (
    <p className="story-note" aria-live="off">
      Undo pressed: {entries.length === 0 ? 'not yet' : entries.join(', ')}
    </p>
  );
}

export const UndoPersistent: Story = {
  parameters: { layout: 'padded' },
  name: 'With Undo, persistent',
  render: function Render() {
    const [log, setLog] = useState<string[]>([]);
    return (
      <div style={block}>
        <p className="story-note">No timer: the readout says so. It goes only by Undo or Dismiss.</p>
        <Replay
          render={(close) => (
            <TimerReadout>
              <Notification
                title="Entry deleted"
                action={{ label: 'Undo', onPress: () => setLog((l) => [...l, new Date().toLocaleTimeString()]) }}
                onClose={close}
              >
                Porridge, 08:10
              </Notification>
            </TimerReadout>
          )}
        />
        <UndoLog entries={log} />
      </div>
    );
  },
};

export const UndoWithTimeout: Story = {
  parameters: { layout: 'padded' },
  name: 'With Undo and a timeout (pause on hover and focus)',
  render: function Render() {
    const [log, setLog] = useState<string[]>([]);
    return (
      <div style={block}>
        <p className="story-note">
          The caller asked for `persist={'{false}'}` and `duration={'{4000}'}`; the minimum raises it to{' '}
          {MIN_ACTION_TIMEOUT_MS / 1000} s. Put the pointer on the notice, or Tab into it: the readout stops. It
          never closes while Undo has focus.
        </p>
        <Replay
          render={(close) => (
            <TimerReadout>
              <Notification
                title="Entry deleted"
                action={{ label: 'Undo', onPress: () => setLog((l) => [...l, new Date().toLocaleTimeString()]) }}
                onClose={close}
                persist={false}
                duration={4000}
              >
                Porridge, 08:10
              </Notification>
            </TimerReadout>
          )}
        />
        <UndoLog entries={log} />
      </div>
    );
  },
};

export const ActionThenConfirmation: Story = {
  parameters: { layout: 'padded' },
  name: 'Action taken → confirmation',
  render: function Render() {
    const [log, setLog] = useState<string[]>([]);
    return (
      <div style={block}>
        <p className="story-note">
          Left: `confirmation="Restored"` replaces the notice, which then closes after 5 s (paused like any
          timer). If Undo had focus, focus moves to the confirmation itself (not to its Dismiss, so a double Enter cannot dismiss it). Right: no confirmation, the
          notice closes at once.
        </p>
        <div className="story-row" style={{ alignItems: 'start' }}>
          <Replay
            render={(close) => (
              <TimerReadout>
                <Notification
                  type="success"
                  title="Entry deleted"
                  action={{ label: 'Undo', onPress: () => setLog((l) => [...l, 'confirm']) }}
                  onClose={close}
                  confirmation="Restored"
                >
                  Porridge, 08:10
                </Notification>
              </TimerReadout>
            )}
          />
          <Replay
            render={(close) => (
              <TimerReadout>
                <Notification
                  title="Entry deleted"
                  action={{ label: 'Undo', onPress: () => setLog((l) => [...l, 'remove']) }}
                  onClose={close}
                >
                  Train, 64.20
                </Notification>
              </TimerReadout>
            )}
          />
        </div>
        <UndoLog entries={log} />
      </div>
    );
  },
};

interface Item {
  id: number;
  title: string;
  detail: string;
  undo: boolean;
}

const SAMPLE = [
  { title: 'Entry deleted', detail: 'Porridge, 08:10', undo: true },
  { title: 'Synced', detail: 'Two entries updated.', undo: false },
  { title: 'Entry moved', detail: 'Invoice 041 → Studio', undo: true },
];

function StackDemo({ german = false, inline = true }: { german?: boolean; inline?: boolean }) {
  const [items, setItems] = useState<Item[]>(() => SAMPLE.map((s, i) => ({ ...s, id: i })));
  const [next, setNext] = useState(SAMPLE.length);
  const remove = (id: number) => setItems((list) => list.filter((x) => x.id !== id));
  const add = () => {
    const s = SAMPLE[next % SAMPLE.length];
    setItems((list) => [...list, { ...s, id: next }]);
    setNext((n) => n + 1);
  };
  return (
    <>
      <Button variant="secondary" size="sm" onPress={add}>
        {german ? 'Noch eine Meldung' : 'Add a notice'}
      </Button>
      <NotificationStack
        label={german ? 'Meldungen' : 'Notifications'}
        className={inline ? 'story-notification-stack--inline' : undefined}
      >
        {items.map((it) =>
          it.undo ? (
            <Notification
              key={it.id}
              title={german ? 'Eintrag gelöscht' : it.title}
              action={{ label: german ? 'Rückgängig' : 'Undo', onPress: () => {} }}
              dismissLabel={german ? 'Schließen' : 'Dismiss'}
              confirmation={german ? 'Wiederhergestellt' : 'Restored'}
              onClose={() => remove(it.id)}
            >
              {it.detail}
            </Notification>
          ) : (
            <Notification
              key={it.id}
              type="success"
              title={german ? 'Synchronisiert' : it.title}
              duration={6000}
              onClose={() => remove(it.id)}
            >
              {german ? 'Zwei Einträge aktualisiert.' : it.detail}
            </Notification>
          ),
        )}
      </NotificationStack>
    </>
  );
}

export const StackOfThree: Story = {
  parameters: { layout: 'padded' },
  name: 'A stack of three',
  render: () => (
    <div style={{ ...block, justifyItems: 'start' }}>
      <p className="story-note">
        Oldest first in the DOM, so reading and Tab order run top to bottom and the newest sits nearest the bottom
        edge. The middle one has no action and keeps the 0.47.1 6 s timer, which does not pause. The two with Undo stay.
        Shown here in the page flow; in an app the stack is fixed at the bottom end.
      </p>
      <StackDemo />
    </div>
  ),
};

export const German: Story = {
  parameters: { layout: 'padded' },
  name: 'German labels',
  render: () => (
    <div style={{ ...block, justifyItems: 'start' }}>
      <p className="story-note">Rückgängig, Schließen, Wiederhergestellt; the region is named "Meldungen".</p>
      <StackDemo german />
    </div>
  ),
};

export const OverAModal: Story = {
  parameters: { layout: 'padded' },
  name: 'Over a modal',
  tags: ['!autodocs'],
  render: function Render() {
    const [open, setOpen] = useState(true);
    const [notice, setNotice] = useState(true);
    const [log, setLog] = useState<string[]>([]);
    return (
      <div style={block}>
        <p className="story-note">
          A real eiDotter Modal (React Aria: focus trapped, page hidden from screen readers) with the stack fixed at
          the bottom end, above it. The notice did not take focus. Tab stays in the modal; F6 moves focus to the
          Notifications landmark, and Tab then reaches Undo. A click on the notice does not close the modal.
        </p>
        <div className="story-row">
          <Button variant="secondary" size="sm" onPress={() => setOpen(true)}>
            Open the modal
          </Button>
          <Button variant="secondary" size="sm" onPress={() => setNotice(true)}>
            Show the notice
          </Button>
        </div>
        <UndoLog entries={log} />
        <Modal
          isOpen={open}
          onOpenChange={setOpen}
          title="Move entry"
          footer={
            <div className="story-row">
              <Button variant="ghost" onPress={() => setOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" onPress={() => setOpen(false)}>
                Move
              </Button>
            </div>
          }
        >
          <p>Invoice 041 moves to Studio with its notes.</p>
        </Modal>
        <NotificationStack>
          {notice && (
            <Notification
              title="Entry deleted"
              action={{ label: 'Undo', onPress: () => setLog((l) => [...l, new Date().toLocaleTimeString()]) }}
              confirmation="Restored"
              onClose={() => setNotice(false)}
            >
              Train, 64.20
            </Notification>
          )}
        </NotificationStack>
      </div>
    );
  },
};

export const Phone375: Story = {
  parameters: { layout: 'padded' },
  name: '375px',
  tags: ['!autodocs'],
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--spacing-3, 12px)' }}>
      <p className="story-note">Each frame is 375px wide. Right: the stack fixed at the bottom end, as in an app.</p>
      <div className="story-row" style={{ alignItems: 'start' }}>
        <Frame storyId="components-notification--frame-phone" title="Notification at 375px" height={760} />
        <Frame storyId="components-notification--frame-phone-fixed" title="Fixed stack at 375px" height={760} />
      </div>
    </div>
  ),
};

export const FramePhone: Story = {
  parameters: { layout: 'padded' },
  name: 'Frame: phone',
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div style={{ ...block, justifyItems: 'start' }}>
      <StackDemo german />
    </div>
  ),
};

export const FramePhoneFixed: Story = {
  parameters: { layout: 'padded' },
  name: 'Frame: phone, fixed stack',
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div style={block}>
      <p className="story-note">Page content under the stack.</p>
      <StackDemo inline={false} />
    </div>
  ),
};

// The toast host: NotificationHost and notify()

function HostDemo() {
  // Its own store, so the story does not share a queue with other stories.
  const [store] = useState(createNotificationStore);
  const count = useRef(0);
  return (
    <>
      <div className="story-row">
        <Button variant="secondary" size="sm" onPress={() => store.notify({ title: 'Item saved', message: `Fixture item ${++count.current}`, type: 'success' })}>
          Success
        </Button>
        <Button variant="secondary" size="sm" onPress={() => store.notify({ title: 'Sync started', message: 'This notice leaves after 6 s.' })}>
          Info
        </Button>
        <Button variant="secondary" size="sm" onPress={() => store.notify({ title: 'Low stock', message: 'Two items left.', type: 'warning' })}>
          Warning
        </Button>
        <Button variant="secondary" size="sm" onPress={() => store.notify({ title: 'Upload failed', message: 'An error stays until it is dismissed.', type: 'error' })}>
          Error
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onPress={() =>
            store.notify({
              title: 'Entry deleted',
              action: { label: 'Undo', onPress: () => {} },
              confirmation: 'Restored',
            })
          }
        >
          With Undo
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onPress={() => {
            store.notify({ id: 'save', title: 'Saving', persist: true });
            setTimeout(() => store.notify({ id: 'save', title: 'Saved', type: 'success' }), 1500);
          }}
        >
          Saving, then Saved
        </Button>
        <Button variant="link" size="sm" onPress={() => store.clear()}>
          Clear all
        </Button>
      </div>
      <NotificationHost store={store} className="story-notification-stack--inline" />
    </>
  );
}

export const Host: Story = {
  parameters: { layout: 'padded' },
  name: 'Toast host: notify()',
  render: () => (
    <div style={{ ...block, justifyItems: 'start' }}>
      <p className="story-note">
        NotificationHost is mounted once; each button calls notify() from an event handler, outside render. Three
        notices show at once and later ones wait. A plain notice leaves after 6 s; an error or a notice with an action
        stays. The same id replaces a notice in place. An app uses the exported notify(); this story passes its own
        store. Shown here in the page flow; in an app the host is fixed at the bottom end.
      </p>
      <HostDemo />
    </div>
  ),
};
