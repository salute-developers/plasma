import { useState } from 'react';

import { useIsomorphicLayoutEffect } from '../../../../hooks/useIsomorphicLayoutEffect';

type MessageOptions<Position extends string> = {
    id?: string;
    position?: Position;
    stacking?: boolean;
};

export type StoredMessage<Position extends string, Options extends MessageOptions<Position>> = {
    id: string;
    revision: number;
    presentationOrder: number;
    text: string;
    options: Options;
    position: Position;
    closing: boolean;
};

let presentationOrder = 0;

export const createMessageStore = <Position extends string, Options extends MessageOptions<Position>>({
    name,
    defaultPosition,
    defaultOptions,
    defaultStacking = false,
    preferManaged = false,
    mountViewport,
}: {
    name: string;
    defaultPosition: Position;
    defaultOptions: Options;
    defaultStacking?: boolean;
    preferManaged?: boolean;
    mountViewport: (onRenderError: (error: unknown) => void) => Promise<void>;
}) => {
    const idPrefix = name.toLowerCase();
    const emptyMessages: StoredMessage<Position, Options>[] = [];
    let messages = emptyMessages;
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
        if (!preferManaged || managedViewports === 0) {
            clear();
        }
        console.error(`Standalone ${name} viewport failed`, error);
    };

    const mountStandalone = (retry = true) => {
        void mountViewport(handleStandaloneFailure).catch((error: unknown) => {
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

    const registerManagedViewport = () => {
        // Managed получает приоритет сразу, пока DOM-хост OverlayProvider ещё может монтироваться.
        managedViewports += 1;
        if (preferManaged) emitChange();

        return () => {
            managedViewports -= 1;

            if (managedViewports > 0 || (!preferManaged && standaloneSelected) || !messages.length) {
                return;
            }

            // Даём завершиться размонтированию дерева, чтобы подхватить только открытые сообщения.
            queueMicrotask(() => {
                if (managedViewports > 0 || (!preferManaged && standaloneSelected) || !messages.length) {
                    return;
                }

                messages = messages.filter((message) => !message.closing);
                if (messages.length) {
                    startStandalone();
                }
                emitChange();
            });
        };
    };

    const show = (text: string, options: Options = defaultOptions) => {
        const stacking = options.stacking ?? defaultStacking;
        revision += 1;
        let id = options.id ?? (stacking ? `${idPrefix}-${revision}` : idPrefix);

        if (options.id === undefined && stacking) {
            const usedIds = new Set(messages.map((message) => message.id));
            while (usedIds.has(id)) {
                revision += 1;
                id = `${idPrefix}-${revision}`;
            }
        }

        if (typeof document === 'undefined') {
            return id;
        }

        const current = messages.find((message) => message.id === id);
        const item: StoredMessage<Position, Options> = {
            id,
            revision,
            presentationOrder: ++presentationOrder,
            text,
            options,
            position: options.position ?? current?.position ?? defaultPosition,
            closing: false,
        };
        messages = current ? messages.map((message) => (message.id === id ? item : message)) : [item, ...messages];
        startStandalone();
        emitChange();

        return id;
    };

    const dismiss = (id: string, expectedRevision?: number) => {
        const message = messages.find((item) => item.id === id);

        if (!message || message.closing || (expectedRevision !== undefined && message.revision !== expectedRevision)) {
            return false;
        }

        messages = messages.map((item) => (item === message ? { ...item, closing: true } : item));
        emitChange();

        return true;
    };

    const hide = (id: string) => {
        dismiss(id);
    };

    const removeRecord = (id: string, expectedRevision: number, closingOnly: boolean) => {
        // Завершение старой анимации не должно удалить новый показ с тем же id.
        const next = messages.filter(
            (message) =>
                message.id !== id || message.revision !== expectedRevision || (closingOnly && !message.closing),
        );

        if (next.length !== messages.length) {
            messages = next;
            emitChange();
        }
    };

    const remove = (id: string, expectedRevision: number) => removeRecord(id, expectedRevision, true);
    const discard = (id: string, expectedRevision: number) => removeRecord(id, expectedRevision, false);

    const clear = () => {
        messages = emptyMessages;
        emitChange();
    };

    const getSnapshot = (managed: boolean) => {
        if (preferManaged) return managed === managedViewports > 0 ? messages : emptyMessages;
        return managed && standaloneSelected ? emptyMessages : messages;
    };

    const useMessages = (managed: boolean) => {
        const [snapshot, setSnapshot] = useState(() => getSnapshot(managed));

        useIsomorphicLayoutEffect(() => {
            const update = () => setSnapshot(getSnapshot(managed));
            const unsubscribe = subscribe(update);
            // Подхватываем вызовы, которые пришли между первым рендером и подпиской.
            update();
            return unsubscribe;
        }, [managed]);

        return snapshot;
    };
    return { show, dismiss, hide, remove, discard, clear, registerManagedViewport, useMessages };
};
