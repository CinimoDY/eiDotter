import {
  DEFAULT_NOTIFY_DURATION_MS,
  createNotificationStore,
  resolveNotifyDuration,
} from './notificationStore';

describe('createNotificationStore', () => {
  it('keeps notices oldest first and returns their ids', () => {
    const store = createNotificationStore();
    const a = store.notify({ title: 'A' });
    const b = store.notify({ title: 'B' });
    expect(a).not.toBe(b);
    expect(store.getSnapshot().map((n) => n.title)).toEqual(['A', 'B']);
  });

  it('replaces a notice with the same id in place', () => {
    const store = createNotificationStore();
    store.notify({ id: 'save', title: 'Saving' });
    store.notify({ title: 'Other' });
    const id = store.notify({ id: 'save', title: 'Saved', type: 'success' });
    expect(id).toBe('save');
    expect(store.getSnapshot().map((n) => n.title)).toEqual(['Saved', 'Other']);
  });

  it('returns the same snapshot until the queue changes', () => {
    const store = createNotificationStore();
    store.notify({ title: 'A' });
    const first = store.getSnapshot();
    expect(store.getSnapshot()).toBe(first);
    store.dismiss('unknown');
    expect(store.getSnapshot()).toBe(first);
    store.notify({ title: 'B' });
    expect(store.getSnapshot()).not.toBe(first);
  });

  it('dismiss with a subscriber marks the notice leaving; remove takes it out', () => {
    const store = createNotificationStore();
    const onClose = jest.fn();
    const unsubscribe = store.subscribe(() => {});
    const id = store.notify({ title: 'A', onClose });
    store.dismiss(id);
    expect(store.getSnapshot()).toEqual([expect.objectContaining({ id, leaving: true })]);
    expect(onClose).not.toHaveBeenCalled();
    store.remove(id);
    store.remove(id);
    expect(store.getSnapshot()).toEqual([]);
    expect(onClose).toHaveBeenCalledTimes(1);
    unsubscribe();
  });

  it('dismiss removes one notice and calls its onClose once', () => {
    const store = createNotificationStore();
    const onClose = jest.fn();
    const id = store.notify({ title: 'A', onClose });
    store.notify({ title: 'B' });
    store.dismiss(id);
    store.dismiss(id);
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(store.getSnapshot().map((n) => n.title)).toEqual(['B']);
  });

  it('clear removes everything and calls every onClose', () => {
    const store = createNotificationStore();
    const a = jest.fn();
    const b = jest.fn();
    store.notify({ title: 'A', onClose: a });
    store.notify({ title: 'B', onClose: b });
    store.clear();
    expect(store.getSnapshot()).toEqual([]);
    expect(a).toHaveBeenCalledTimes(1);
    expect(b).toHaveBeenCalledTimes(1);
  });

  it('notifies subscribers on change and stops after unsubscribe', () => {
    const store = createNotificationStore();
    const listener = jest.fn();
    const unsubscribe = store.subscribe(listener);
    const id = store.notify({ title: 'A' });
    store.dismiss(id);
    expect(listener).toHaveBeenCalledTimes(2);
    unsubscribe();
    store.notify({ title: 'B' });
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('an onClose may raise the next notice', () => {
    const store = createNotificationStore();
    const id = store.notify({ title: 'A', onClose: () => store.notify({ title: 'B' }) });
    store.dismiss(id);
    expect(store.getSnapshot().map((n) => n.title)).toEqual(['B']);
  });
});

describe('resolveNotifyDuration', () => {
  it('gives a plain notice the default timer', () => {
    expect(resolveNotifyDuration({})).toBe(DEFAULT_NOTIFY_DURATION_MS);
    expect(resolveNotifyDuration({ type: 'success' })).toBe(DEFAULT_NOTIFY_DURATION_MS);
  });

  it('gives an error or a notice with an action no default timer', () => {
    expect(resolveNotifyDuration({ type: 'error' })).toBeUndefined();
    expect(resolveNotifyDuration({ action: { label: 'Undo', onPress: () => {} } })).toBeUndefined();
  });

  it("keeps the caller's duration", () => {
    expect(resolveNotifyDuration({ type: 'error', duration: 9000 })).toBe(9000);
    expect(resolveNotifyDuration({ duration: 2000 })).toBe(2000);
  });
});
