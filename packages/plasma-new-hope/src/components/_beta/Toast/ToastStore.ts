import { useEffect, useState } from 'react';

import type { ShowToastOptions, ShowToastProps, ToastPosition } from './Toast.types';

export type StoredToast = {
    id: string;
    revision: number;
    text: string;
    options: ShowToastOptions;
    position: ToastPosition;
    closing: boolean;
};

const emptyToasts: StoredToast[] = [];
let toasts = emptyToasts;
let revision = 0;
let managedViewports = 0;
const listeners = new Set<() => void>();
let standaloneSelected = false;

const subscribe = (listener: () => void) => {
    listeners.add(listener);

    return () => {
        listeners.delete(listener);
    };
};

const handleStandaloneFailure = (error: unknown) => {
    // Без viewport таймеры показа и завершение закрытия не сработают.
    standaloneSelected = false;
    clearToasts();
    console.error('Standalone Toast viewport failed', error);
};

const mountStandalone = (retry = true) => {
    void import('./StandaloneToastViewport')
        .then(({ mountStandaloneToastViewport }) => mountStandaloneToastViewport(handleStandaloneFailure))
        .catch((error: unknown) => {
            if (retry) {
                setTimeout(() => mountStandalone(false), 500);
                return;
            }

            handleStandaloneFailure(error);
        });
};

const startStandalone = () => {
    if (managedViewports > 0 || standaloneSelected) {
        return;
    }

    // Закрепляем режим до загрузки чанка, чтобы позже подключённый провайдер не перехватил очередь.
    standaloneSelected = true;
    mountStandalone();
};

const emitChange = () => {
    listeners.forEach((listener) => listener());
};

export const registerManagedViewport = () => {
    // Managed получает приоритет сразу, пока DOM-хост OverlayProvider ещё может монтироваться.
    managedViewports += 1;

    return () => {
        managedViewports -= 1;

        if (managedViewports > 0 || standaloneSelected || !toasts.length) {
            return;
        }

        // Даём завершиться размонтированию дерева, чтобы подхватить только открытые сообщения.
        queueMicrotask(() => {
            if (managedViewports > 0 || standaloneSelected || !toasts.length) {
                return;
            }

            toasts = toasts.filter((toast) => !toast.closing);
            if (toasts.length) {
                startStandalone();
            }
            emitChange();
        });
    };
};

export const showToast: ShowToastProps = (text, options = {}) => {
    revision += 1;
    let id = options.id ?? (options.stacking ? `toast-${revision}` : 'toast');

    if (options.id === undefined && options.stacking) {
        const usedIds = new Set(toasts.map((toast) => toast.id));
        while (usedIds.has(id)) {
            revision += 1;
            id = `toast-${revision}`;
        }
    }

    if (typeof document === 'undefined') {
        return id;
    }

    const current = toasts.find((toast) => toast.id === id);
    const item: StoredToast = {
        id,
        revision,
        text,
        options,
        position: options.position ?? current?.position ?? 'bottom',
        closing: false,
    };
    toasts = current ? toasts.map((toast) => (toast.id === id ? item : toast)) : [item, ...toasts];
    startStandalone();
    emitChange();

    return id;
};

export const dismissToast = (id: string, expectedRevision?: number) => {
    const toast = toasts.find((item) => item.id === id);

    if (!toast || toast.closing || (expectedRevision !== undefined && toast.revision !== expectedRevision)) {
        return false;
    }

    toasts = toasts.map((item) => (item === toast ? { ...item, closing: true } : item));
    emitChange();

    return true;
};

export const hideToast = (id: string) => {
    dismissToast(id);
};

export const removeToast = (id: string, expectedRevision: number) => {
    // Завершение старой анимации не должно удалить новый показ с тем же id.
    const next = toasts.filter((toast) => toast.id !== id || toast.revision !== expectedRevision || !toast.closing);

    if (next.length !== toasts.length) {
        toasts = next;
        emitChange();
    }
};

export const clearToasts = () => {
    toasts = emptyToasts;
    emitChange();
};

const getToastSnapshot = (managed: boolean) => (managed && standaloneSelected ? emptyToasts : toasts);

export const useToastStore = (managed: boolean) => {
    const [snapshot, setSnapshot] = useState(() => getToastSnapshot(managed));

    useEffect(() => {
        const update = () => setSnapshot(getToastSnapshot(managed));
        const unsubscribe = subscribe(update);
        // Подхватываем вызовы, которые пришли между первым рендером и подпиской.
        update();
        return unsubscribe;
    }, [managed]);

    return snapshot;
};
