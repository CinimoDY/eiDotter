import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { NotificationHost } from './NotificationHost';
import {
  DEFAULT_NOTIFY_DURATION_MS,
  clearNotifications,
  createNotificationStore,
  dismissNotification,
  notify,
} from './notificationStore';
import * as barrel from '../../../index';

const notices = () => [...document.querySelectorAll('.eidotter-notification')];
/** Ends the exit animation of a closing notice (jsdom has no AnimationEvent). */
const endExit = (el: Element) => {
  const event = new Event('animationend', { bubbles: true });
  Object.defineProperty(event, 'animationName', { value: 'eidotter-pop-out' });
  act(() => {
    el.dispatchEvent(event);
  });
};

/** Dismiss from code, then let the exit finish (the fallback timer). */
const dismissAndWait = (id: string) => {
  act(() => dismissNotification(id));
  act(() => {
    jest.advanceTimersByTime(400);
  });
};

describe('NotificationHost', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    act(() => clearNotifications());
    jest.useRealTimers();
  });

  it('renders an empty labelled region with a polite live region', () => {
    render(<NotificationHost label="Meldungen" />);
    const region = screen.getByRole('region', { name: 'Meldungen' });
    expect(region.querySelector('[aria-live="polite"]')).toBeInTheDocument();
    expect(notices()).toHaveLength(0);
  });

  it('shows a notice raised with notify() outside React', () => {
    render(<NotificationHost />);
    act(() => {
      notify({ title: 'Item saved', message: 'Leica M6', type: 'success' });
    });
    expect(screen.getByText('Item saved')).toBeInTheDocument();
    expect(screen.getByText('Leica M6')).toBeInTheDocument();
    expect(notices()[0]).toHaveAttribute('data-type', 'success');
  });

  it('renders the four tones, and only an error is an alert', () => {
    render(<NotificationHost max={4} />);
    act(() => {
      notify({ title: 'Info' });
      notify({ title: 'Ok', type: 'success' });
      notify({ title: 'Careful', type: 'warning' });
      notify({ title: 'Failed', type: 'error' });
    });
    expect(notices().map((n) => n.getAttribute('data-type'))).toEqual(['primary', 'success', 'warning', 'error']);
    expect(notices().map((n) => n.getAttribute('role'))).toEqual([null, null, null, 'alert']);
  });

  it('auto-dismisses a plain notice after the default duration', () => {
    const onClose = jest.fn();
    render(<NotificationHost />);
    act(() => {
      notify({ title: 'Synced', onClose });
    });
    act(() => {
      jest.advanceTimersByTime(DEFAULT_NOTIFY_DURATION_MS - 1);
    });
    expect(notices()[0]).not.toHaveClass('eidotter-notification--closing');
    act(() => {
      jest.advanceTimersByTime(1);
    });
    expect(notices()[0]).toHaveClass('eidotter-notification--closing');
    endExit(notices()[0]);
    expect(notices()).toHaveLength(0);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('keeps an error and a notice with an action until dismissed', () => {
    render(<NotificationHost />);
    act(() => {
      notify({ title: 'Upload failed', type: 'error' });
      notify({ title: 'Entry deleted', action: { label: 'Undo', onPress: () => {} } });
    });
    act(() => {
      jest.advanceTimersByTime(60_000);
    });
    expect(notices()).toHaveLength(2);
    expect(notices().some((n) => n.classList.contains('eidotter-notification--closing'))).toBe(false);
  });

  it('dismisses by hand', () => {
    render(<NotificationHost />);
    act(() => {
      notify({ title: 'Upload failed', type: 'error' });
    });
    fireEvent.click(screen.getByRole('button', { name: 'Close notification' }));
    endExit(notices()[0]);
    expect(notices()).toHaveLength(0);
  });

  it('dismissNotification removes a notice from code', () => {
    render(<NotificationHost />);
    let id = '';
    act(() => {
      id = notify({ title: 'Uploading', persist: true });
    });
    dismissAndWait(id);
    expect(notices()).toHaveLength(0);
  });

  it('dismissNotification plays the exit animation before the notice leaves', () => {
    render(<NotificationHost />);
    let id = '';
    act(() => {
      id = notify({ title: 'Uploading', persist: true });
    });
    act(() => dismissNotification(id));
    expect(notices()).toHaveLength(1);
    expect(notices()[0]).toHaveClass('eidotter-notification--closing');
    endExit(notices()[0]);
    expect(notices()).toHaveLength(0);
  });

  it('a waiting notice dismissed from code is dropped without an animation', () => {
    const onClose = jest.fn();
    render(<NotificationHost max={1} />);
    let waiting = '';
    act(() => {
      notify({ title: 'Showing', persist: true });
      waiting = notify({ title: 'Waiting', persist: true, onClose });
    });
    act(() => dismissNotification(waiting));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(notices()).toHaveLength(1);
  });

  it('replaces a notice with the same id', () => {
    render(<NotificationHost />);
    act(() => {
      notify({ id: 'save', title: 'Saving', persist: true });
    });
    act(() => {
      notify({ id: 'save', title: 'Saved', type: 'success' });
    });
    expect(notices()).toHaveLength(1);
    expect(screen.getByText('Saved')).toBeInTheDocument();
  });

  it('shows at most `max` notices; the rest wait their turn with a fresh timer', () => {
    render(<NotificationHost max={2} />);
    act(() => {
      notify({ title: 'One', duration: 1000 });
      notify({ title: 'Two', persist: true });
      notify({ title: 'Three', duration: 1000 });
    });
    expect(notices()).toHaveLength(2);
    expect(screen.queryByText('Three')).not.toBeInTheDocument();

    act(() => {
      jest.advanceTimersByTime(1000);
    });
    endExit(notices()[0]);
    expect(screen.getByText('Three')).toBeInTheDocument();

    // Three waited 1000 ms in the queue; its own second starts now.
    act(() => {
      jest.advanceTimersByTime(999);
    });
    expect(notices()[1]).not.toHaveClass('eidotter-notification--closing');
    act(() => {
      jest.advanceTimersByTime(1);
    });
    expect(notices()[1]).toHaveClass('eidotter-notification--closing');
  });

  it('a new notice does not restart the timers of the ones already showing', () => {
    render(<NotificationHost />);
    act(() => {
      notify({ title: 'One', duration: 1000 });
    });
    act(() => {
      jest.advanceTimersByTime(900);
    });
    act(() => {
      notify({ title: 'Two', persist: true });
    });
    act(() => {
      jest.advanceTimersByTime(100);
    });
    expect(notices()[0]).toHaveClass('eidotter-notification--closing');
  });

  it('runs an action once and shows the confirmation', () => {
    const onPress = jest.fn();
    render(<NotificationHost />);
    act(() => {
      notify({ title: 'Entry deleted', action: { label: 'Undo', onPress }, confirmation: 'Restored' });
    });
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Restored')).toBeInTheDocument();
  });

  it('pauses a timer while the pointer is over the notice or focus is inside it', () => {
    render(<NotificationHost />);
    act(() => {
      notify({ title: 'Synced', duration: 1000 });
    });
    const notice = notices()[0];
    act(() => {
      jest.advanceTimersByTime(900);
    });
    fireEvent.pointerEnter(notice);
    act(() => {
      jest.advanceTimersByTime(5000);
    });
    expect(notice).not.toHaveClass('eidotter-notification--closing');
    fireEvent.pointerLeave(notice);

    fireEvent.focus(screen.getByRole('button', { name: 'Close notification' }));
    act(() => {
      jest.advanceTimersByTime(5000);
    });
    expect(notice).not.toHaveClass('eidotter-notification--closing');
    fireEvent.blur(screen.getByRole('button', { name: 'Close notification' }));

    act(() => {
      jest.advanceTimersByTime(99);
    });
    expect(notice).not.toHaveClass('eidotter-notification--closing');
    act(() => {
      jest.advanceTimersByTime(1);
    });
    expect(notice).toHaveClass('eidotter-notification--closing');
  });

  it('names the controls from the host labels; a notice\'s own label wins', () => {
    render(
      <NotificationHost
        labels={{ close: 'Meldung schließen', dismiss: 'Schließen', icon: { success: 'Erfolg' } }}
      />,
    );
    act(() => {
      notify({ title: 'Gespeichert', type: 'success', persist: true });
      notify({ title: 'Gelöscht', action: { label: 'Rückgängig', onPress: () => {} } });
      notify({ title: 'Fehler', type: 'error', closeLabel: 'Fehler schließen', iconLabel: 'Fehler' });
    });
    expect(screen.getByRole('button', { name: 'Meldung schließen' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Schließen' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Fehler schließen' })).toBeInTheDocument();
    expect(screen.getByLabelText('Erfolg')).toBeInTheDocument();
    expect(screen.getByLabelText('Fehler')).toBeInTheDocument();
    // No host label for this type: the default name stays.
    expect(screen.getByLabelText('primary notification')).toBeInTheDocument();
  });

  it('shows an error at once, over the limit', () => {
    render(<NotificationHost max={2} />);
    act(() => {
      notify({ title: 'One', persist: true });
      notify({ title: 'Two', persist: true });
      notify({ title: 'Three', persist: true });
      notify({ title: 'Failed', type: 'error' });
    });
    expect(screen.queryByText('Three')).not.toBeInTheDocument();
    expect(screen.getByText('Failed')).toBeInTheDocument();
    expect(notices()).toHaveLength(3);
  });

  it('moves focus to the next notice when the focused one leaves', () => {
    render(<NotificationHost />);
    let first = '';
    act(() => {
      first = notify({ title: 'One', persist: true, closeLabel: 'Close one' });
      notify({ title: 'Two', persist: true, closeLabel: 'Close two' });
    });
    act(() => screen.getByRole('button', { name: 'Close one' }).focus());
    dismissAndWait(first);
    expect(screen.getByRole('button', { name: 'Close two' })).toHaveFocus();
  });

  it('moves focus to the notice before when the last one leaves', () => {
    render(<NotificationHost />);
    let second = '';
    act(() => {
      notify({ title: 'One', persist: true, closeLabel: 'Close one' });
      second = notify({ title: 'Two', persist: true, closeLabel: 'Close two' });
    });
    act(() => screen.getByRole('button', { name: 'Close two' }).focus());
    dismissAndWait(second);
    expect(screen.getByRole('button', { name: 'Close one' })).toHaveFocus();
  });

  it('returns focus to where it came from when the only notice leaves', () => {
    render(
      <>
        <button type="button">Save</button>
        <NotificationHost />
      </>,
    );
    const save = screen.getByRole('button', { name: 'Save' });
    act(() => {
      notify({ title: 'Failed', type: 'error' });
    });
    const close = screen.getByRole('button', { name: 'Close notification' });
    act(() => save.focus());
    fireEvent.focus(close, { relatedTarget: save });
    act(() => close.focus());
    fireEvent.click(close);
    endExit(notices()[0]);
    expect(notices()).toHaveLength(0);
    expect(save).toHaveFocus();
  });

  it('leaves focus alone when a notice without focus leaves', () => {
    render(
      <>
        <button type="button">Save</button>
        <NotificationHost />
      </>,
    );
    const save = screen.getByRole('button', { name: 'Save' });
    let id = '';
    act(() => {
      id = notify({ title: 'One', persist: true });
    });
    act(() => save.focus());
    dismissAndWait(id);
    expect(save).toHaveFocus();
  });

  it('takes its own store, separate from notify()', () => {
    const store = createNotificationStore();
    render(<NotificationHost store={store} />);
    act(() => {
      notify({ title: 'Default store' });
      store.notify({ title: 'Own store' });
    });
    expect(screen.getByText('Own store')).toBeInTheDocument();
    expect(screen.queryByText('Default store')).not.toBeInTheDocument();
  });

  it('renders the empty region on the server, whatever the queue holds', () => {
    const store = createNotificationStore();
    store.notify({ title: 'Queued before render' });
    const html = renderToString(<NotificationHost store={store} />);
    expect(html).toContain('aria-live="polite"');
    expect(html).not.toContain('Queued before render');
  });

  it('is exported from the package barrel', () => {
    expect(barrel.NotificationHost).toBe(NotificationHost);
    expect(barrel.notify).toBe(notify);
    expect(typeof barrel.dismissNotification).toBe('function');
    expect(typeof barrel.clearNotifications).toBe('function');
    expect(typeof barrel.createNotificationStore).toBe('function');
    expect(barrel.DEFAULT_NOTIFY_DURATION_MS).toBe(DEFAULT_NOTIFY_DURATION_MS);
  });
});
