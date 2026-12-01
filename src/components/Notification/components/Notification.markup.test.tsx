/**
 * @jest-environment node
 */
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Notification, NotificationStack } from './Notification';
import type { NotificationProps } from './Notification';
import {
  HOLD_RECHECK_MS,
  MIN_ACTION_TIMEOUT_MS,
  createNoticeTimer,
  once,
  resolveTiming,
} from './noticeTimer';

/*
 * These tests run in node without a DOM: the timing rules are tested on the
 * plain timer module with fake timers, and the component on its
 * server-rendered markup. The wiring of hover and focus to the timer was
 * checked in a browser.
 */

const html = (el: React.ReactElement) => renderToStaticMarkup(el);
const noop = () => {};

describe('timing rules', () => {
  it('no timer when an action is present, by default', () => {
    expect(resolveTiming({ hasAction: true })).toEqual({ timeoutMs: null, pausable: true });
    // a duration alone does not start one: persist defaults to true
    expect(resolveTiming({ hasAction: true, duration: 4000 }).timeoutMs).toBeNull();
  });

  it('the minimum timeout is enforced', () => {
    expect(resolveTiming({ hasAction: true, persist: false, duration: 3000 }).timeoutMs).toBe(MIN_ACTION_TIMEOUT_MS);
    expect(resolveTiming({ hasAction: true, persist: false }).timeoutMs).toBe(MIN_ACTION_TIMEOUT_MS);
    expect(resolveTiming({ hasAction: true, persist: false, duration: 30_000 }).timeoutMs).toBe(30_000);
    expect(MIN_ACTION_TIMEOUT_MS).toBeGreaterThanOrEqual(10_000);
  });

  it('without an action: today’s duration, no minimum, no pause', () => {
    expect(resolveTiming({ hasAction: false, duration: 3000 })).toEqual({ timeoutMs: 3000, pausable: false });
    expect(resolveTiming({ hasAction: false })).toEqual({ timeoutMs: null, pausable: false });
  });
});

describe('notice timer (fake timers)', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('expires at the minimum, not at a shorter duration', () => {
    const expire = jest.fn();
    const ms = resolveTiming({ hasAction: true, persist: false, duration: 3000 }).timeoutMs!;
    createNoticeTimer(ms, expire).start();
    jest.advanceTimersByTime(3000);
    expect(expire).not.toHaveBeenCalled();
    jest.advanceTimersByTime(MIN_ACTION_TIMEOUT_MS - 3000);
    expect(expire).toHaveBeenCalledTimes(1);
  });

  for (const reason of ['hover', 'focus'] as const) {
    it(`pauses while ${reason === 'hover' ? 'hovered' : 'focused'} and resumes with the time left`, () => {
      const expire = jest.fn();
      const t = createNoticeTimer(15_000, expire);
      t.start();
      jest.advanceTimersByTime(5000);
      t.pause(reason);
      expect(t.snapshot()).toMatchObject({ state: 'paused', remainingMs: 10_000, endsAt: null });
      jest.advanceTimersByTime(60_000);
      expect(expire).not.toHaveBeenCalled();
      t.resume(reason);
      expect(t.snapshot().state).toBe('running');
      jest.advanceTimersByTime(9_999);
      expect(expire).not.toHaveBeenCalled();
      jest.advanceTimersByTime(1);
      expect(expire).toHaveBeenCalledTimes(1);
    });
  }

  it('stays paused until every reason is gone (hover and focus)', () => {
    const expire = jest.fn();
    const t = createNoticeTimer(15_000, expire);
    t.start();
    t.pause('hover');
    t.pause('focus');
    t.resume('hover');
    jest.advanceTimersByTime(60_000);
    expect(expire).not.toHaveBeenCalled();
    t.resume('focus');
    jest.advanceTimersByTime(15_000);
    expect(expire).toHaveBeenCalledTimes(1);
  });

  it('a reason held before start keeps it paused (pointer already on it)', () => {
    const expire = jest.fn();
    const t = createNoticeTimer(15_000, expire, { initialReasons: ['hover'] });
    t.start();
    jest.advanceTimersByTime(60_000);
    expect(expire).not.toHaveBeenCalled();
    expect(t.snapshot().state).toBe('paused');
  });

  it('is not removed while the action has focus', () => {
    const expire = jest.fn();
    let actionFocused = true;
    const t = createNoticeTimer(15_000, expire, { isHeld: () => actionFocused });
    t.start();
    jest.advanceTimersByTime(15_000 + 10 * HOLD_RECHECK_MS);
    expect(expire).not.toHaveBeenCalled();
    actionFocused = false;
    jest.advanceTimersByTime(HOLD_RECHECK_MS);
    expect(expire).toHaveBeenCalledTimes(1);
  });

  it('dispose stops it', () => {
    const expire = jest.fn();
    const t = createNoticeTimer(15_000, expire);
    t.start();
    t.dispose();
    jest.advanceTimersByTime(60_000);
    expect(expire).not.toHaveBeenCalled();
  });
});

describe('action', () => {
  it('fires once', () => {
    const onPress = jest.fn();
    const run = once(onPress);
    expect(run()).toBe(true);
    expect(run()).toBe(false);
    run();
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('renders one Button with the verb, and a named Dismiss instead of the ×', () => {
    const m = html(
      <Notification title="Entry deleted" action={{ label: 'Undo', onPress: noop }} onClose={noop} />,
    );
    expect(m.match(/<button/g)).toHaveLength(2);
    expect(m).toMatch(/<button[^>]*class="[^"]*eidotter-btn--secondary[^"]*"[^>]*>.*?Undo<\/span><\/button>/);
    expect(m).toMatch(/<button[^>]*eidotter-btn--link[^>]*>.*?Dismiss<\/span><\/button>/);
    expect(m).not.toContain('Close notification');
    expect(m).toContain('role="status"');
    // no timer by default: no timer state on the element
    expect(m).not.toContain('data-timer');
  });

  it('German labels', () => {
    const m = html(
      <Notification
        title="Eintrag gelöscht"
        action={{ label: 'Rückgängig', onPress: noop }}
        dismissLabel="Schließen"
        onClose={noop}
      />,
    );
    expect(m).toContain('Rückgängig</span></button>');
    expect(m).toContain('Schließen</span></button>');
  });
});

/*
 * The eiDotter 0.47.1 markup of Notification without an action, rendered by
 * 0.47.1 itself. The guarantee "no new props = the 0.47.1 markup" is these
 * strings. React Aria's generated ids are replaced by "…" on both sides: they
 * depend on the hook tree, nothing else may differ.
 */
const MARKUP_0_47_1: Array<[NotificationProps, string]> = [
  [
    { title: 'Synced', children: 'Two entries updated.' },
    '<div class="w-full max-w-[400px] font-dos text-dos-text-base border border-dos-border-default eidotter-notification eidotter-notification--primary" role="status" data-type="primary"><div class="flex flex-row gap-4 p-4"><div class="eidotter-notification__icon"><span class="icon" role="img" aria-label="primary notification"><svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" xmlns="http://www.w3.org/2000/svg" class="icon__svg"><path d="M4 2h16v2H4zm0 18h16v2H4zM2 4h2v16H2zm18 0h2v16h-2zm-9 5h2V7h-2zm0 8h2v-6h-2z"></path></svg></span></div><div class="flex-1 flex flex-col gap-3 min-w-0"><div class="flex flex-col gap-1"><div class="eidotter-notification__title font-dos leading-[140%]">Synced</div><div class="eidotter-notification__text font-dos leading-[140%]">Two entries updated.</div></div></div></div></div>',
  ],
  [
    { type: 'error', title: 'Sync failed', onClose: noop, duration: 4000 },
    '<div class="w-full max-w-[400px] font-dos text-dos-text-base border border-dos-border-default eidotter-notification eidotter-notification--error" role="alert" data-type="error"><div class="flex flex-row gap-4 p-4"><div class="eidotter-notification__icon"><span class="icon" role="img" aria-label="error notification"><svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" xmlns="http://www.w3.org/2000/svg" class="icon__svg"><path d="M4 2h16v2H4zm0 18h16v2H4zM20 4h2v16h-2zM2 4h2v16H2zm9 2h2v8h-2zm0 10h2v2h-2z"></path></svg></span></div><div class="flex-1 flex flex-col gap-3 min-w-0"><div class="flex flex-col gap-1"><div class="eidotter-notification__title font-dos leading-[140%]">Sync failed</div></div></div><button class="inline-flex items-center justify-center shrink-0 eidotter-icon-button eidotter-notification__close" data-rac="" type="button" tabindex="0" data-react-aria-pressable="true" aria-label="Close notification" id="…"><span class="eidotter-icon-button__glyph" aria-hidden="true"><span class="icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" xmlns="http://www.w3.org/2000/svg" class="icon__svg"><path d="M5 5h2v2H5zM7 7h2v2H7zM9 9h2v2H9zM11 11h2v2h-2zM13 13h2v2h-2zM15 15h2v2h-2zM17 17h2v2h-2zM17 5h2v2h-2zM15 7h2v2h-2zM13 9h2v2h-2zM9 13h2v2H9zM7 15h2v2H7zM5 17h2v2H5z"></path></svg></span></span></button></div></div>',
  ],
  [
    { type: 'success', title: 'Saved', showIcon: false, onClose: noop, actions: [{ label: 'View', onClick: noop }] },
    '<div class="w-full max-w-[400px] font-dos text-dos-text-base border border-dos-border-default eidotter-notification eidotter-notification--success" role="status" data-type="success"><div class="flex flex-row gap-4 p-4"><div class="flex-1 flex flex-col gap-3 min-w-0 pr-8"><div class="flex flex-col gap-1"><div class="eidotter-notification__title font-dos leading-[140%]">Saved</div></div><div class="flex flex-row gap-3"><button class="eidotter-notification__action" data-rac="" type="button" tabindex="0" data-react-aria-pressable="true" id="…">View</button></div></div><button class="inline-flex items-center justify-center shrink-0 eidotter-icon-button eidotter-notification__close" data-rac="" type="button" tabindex="0" data-react-aria-pressable="true" aria-label="Close notification" id="…"><span class="eidotter-icon-button__glyph" aria-hidden="true"><span class="icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" xmlns="http://www.w3.org/2000/svg" class="icon__svg"><path d="M5 5h2v2H5zM7 7h2v2H7zM9 9h2v2H9zM11 11h2v2h-2zM13 13h2v2h-2zM15 15h2v2h-2zM17 17h2v2h-2zM17 5h2v2h-2zM15 7h2v2h-2zM13 9h2v2h-2zM9 13h2v2H9zM7 15h2v2H7zM5 17h2v2H5z"></path></svg></span></span></button></div></div>',
  ],
  [
    { type: 'warning', title: 'Upload', progress: 40, progressLabel: '40%', className: 'x' },
    '<div class="w-full max-w-[400px] font-dos text-dos-text-base border border-dos-border-default eidotter-notification eidotter-notification--warning x" role="status" data-type="warning"><div class="flex flex-row gap-4 p-4"><div class="eidotter-notification__icon"><span class="icon" role="img" aria-label="warning notification"><svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" xmlns="http://www.w3.org/2000/svg" class="icon__svg"><path d="M2 10h2v2H2zm0 4h2v-2H2zm20-4h-2v2h2zm0 4h-2v-2h2zM4 8h2v2H4zm0 8h2v-2H4zm16-8h-2v2h2zm0 8h-2v-2h2zM6 6h2v2H6zm0 12h2v-2H6zM18 6h-2v2h2zm0 12h-2v-2h2zM8 4h2v2H8zm0 16h2v-2H8zm8-16h-2v2h2zm0 16h-2v-2h2zM10 2h2v2h-2zm0 20h2v-2h-2zm4-20h-2v2h2zm0 20h-2v-2h2zm-3-5h2v-2h-2zm0-4h2V7h-2z"></path></svg></span></div><div class="flex-1 flex flex-col gap-3 min-w-0"><div class="flex flex-col gap-1"><div class="eidotter-notification__title font-dos leading-[140%]">Upload</div></div><div class="flex flex-col gap-1"><div class="inline-flex items-center gap-2 font-dos eidotter-progress text-dos-text-base eidotter-progress--default eidotter-progress--full-width" role="progressbar" aria-label="Progress: 40%" aria-valuenow="40" aria-valuemin="0" aria-valuemax="100"><span class="eidotter-progress__track"><span class="eidotter-progress__bar"><span class="eidotter-progress__empty">░░░░░░░░░░░░░░░░░░░░</span><span class="eidotter-progress__fill" style="--fill-pct:40">████████████████████</span></span></span></div><div class="eidotter-notification__text font-dos text-dos-text-base">40%</div></div></div></div></div>',
  ],
  [
    { type: 'gray', children: 'Plain', avatar: <img alt="" src="a.png" /> },
    '<link rel="preload" as="image" href="a.png"/><div class="w-full max-w-[400px] font-dos text-dos-text-base border border-dos-border-default eidotter-notification eidotter-notification--gray" role="status" data-type="gray"><div class="flex flex-row gap-4 p-4"><div class="eidotter-notification__avatar flex-shrink-0"><img alt="" src="a.png"/></div><div class="flex-1 flex flex-col gap-3 min-w-0"><div class="flex flex-col gap-1"><div class="eidotter-notification__text font-dos leading-[140%]">Plain</div></div></div></div></div>',
  ],
];

describe('without an action, behaviour equals 0.47.1', () => {
  const ids = (m: string) => m.replace(/id="react-aria-[^"]*"/g, 'id="…"');
  for (const [props, markup] of MARKUP_0_47_1) {
    it(`0.47.1 markup: ${props.title ?? 'plain'}`, () => {
      expect(ids(html(<Notification {...props} />))).toBe(markup);
    });
  }
});

describe('NotificationStack', () => {
  it('a labelled landmark with a persistent polite region; notices drop status, errors keep alert', () => {
    const m = html(
      <NotificationStack>
        <Notification title="Deleted" action={{ label: 'Undo', onPress: noop }} />
        <Notification title="Synced" />
        <Notification type="error" title="Failed" />
      </NotificationStack>,
    );
    expect(m).toMatch(/^<section[^>]*aria-label="Notifications"/);
    expect(m).toContain('data-react-aria-top-layer="true"');
    expect(m).toContain('aria-live="polite"');
    expect(m).not.toContain('role="status"');
    expect(m.match(/role="alert"/g)).toHaveLength(1);
    // order is DOM order: oldest first
    expect(m.indexOf('Deleted')).toBeLessThan(m.indexOf('Synced'));
  });
});
