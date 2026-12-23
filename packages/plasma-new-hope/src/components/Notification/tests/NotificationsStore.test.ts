import { describe, afterEach, expect, it, vi } from 'vitest';

import { createNotificationsApi, createNotificationsStore } from '../NotificationsStore';

afterEach(() => {
    vi.useRealTimers();
});

describe('NotificationsStore', () => {
    it('calls onTimeoutClose once for the expired notification only', () => {
        vi.useFakeTimers();

        const store = createNotificationsStore();
        const { addNotification } = createNotificationsApi(store);
        const onExpired = vi.fn();
        const onPersistent = vi.fn();
        const expired = addNotification({ onTimeoutClose: onExpired }, 1000);
        const persistent = addNotification({ onTimeoutClose: onPersistent }, 0);

        vi.advanceTimersByTime(999);

        expect(onExpired).not.toHaveBeenCalled();

        vi.advanceTimersByTime(1);

        expect(onExpired).toHaveBeenCalledExactlyOnceWith();
        expect(store.get().notifications.find(({ id }) => id === expired)?.isHidden).toBe(true);

        vi.runAllTimers();

        expect(store.get().notifications.map(({ id }) => id)).toEqual([persistent]);
        expect(onPersistent).not.toHaveBeenCalled();
        expect(onExpired).toHaveBeenCalledTimes(1);
    });

    it('does not report a timeout for a notification already removed manually', () => {
        vi.useFakeTimers();

        const store = createNotificationsStore();
        const { addNotification, closeNotification } = createNotificationsApi(store);
        const onTimeoutClose = vi.fn();
        const id = addNotification({ onTimeoutClose }, 1000);

        closeNotification(id, 0);
        vi.runAllTimers();

        expect(store.get().notifications).toEqual([]);
        expect(onTimeoutClose).not.toHaveBeenCalled();
    });
});
