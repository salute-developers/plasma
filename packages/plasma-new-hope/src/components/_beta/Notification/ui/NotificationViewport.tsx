import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import cls from 'classnames';

import { useIsomorphicLayoutEffect } from '../../../../hooks/useIsomorphicLayoutEffect';
import { MessageErrorBoundary } from '../../Overlay/messages/MessageErrorBoundary';
import { MessageStack } from '../../Overlay/messages/MessageStack';
import { moveMessageNode } from '../../Overlay/messages/moveMessageNode';
import { useToastStackSpace } from '../../Overlay/messages/toastStackSpace';
import { useMessagePortal } from '../../Overlay/messages/useMessagePortal';
import { useMessageLifecycle } from '../../Overlay/messages/useMessageLifecycle';
import {
    discardNotification,
    dismissNotification,
    removeNotification,
    registerManagedNotificationViewport,
    useNotificationStore,
} from '../store/NotificationStore';
import type { StoredNotification } from '../store/NotificationStore';
import type { NotificationPosition } from '../Notification.types';
import styles from '../Notification.module.css';

import { NotificationCard } from './NotificationCard';

const positions: NotificationPosition[] = ['top-left', 'top', 'top-right', 'bottom-left', 'bottom', 'bottom-right'];

const NotificationMessage = ({ message }: { message: StoredNotification }) => {
    const { id, revision, text, closing, position, options } = message;
    const {
        id: _id,
        stacking: _stacking,
        position: _position,
        stackClassName: _stackClassName,
        width: _width,
        duration,
        onClose,
        actions,
        onMouseEnter,
        onMouseLeave,
        onFocus,
        onBlur,
        ...rest
    } = options;
    const close = () => {
        if (dismissNotification(id, revision)) {
            onClose?.();
        }
    };

    const { node, handlers } = useMessageLifecycle({
        position,
        revision,
        closing,
        duration: React.Children.toArray(actions).length ? undefined : duration,
        onClose: close,
        onExited: () => removeNotification(id, revision),
        events: { onMouseEnter, onMouseLeave, onFocus, onBlur },
    });

    return (
        <NotificationCard {...rest} ref={node} actions={actions} closing={closing} onClose={close} {...handlers}>
            {text}
        </NotificationCard>
    );
};

type StacksProps = {
    messages: StoredNotification[];
    compact: boolean;
    managed: boolean;
    space: { top: number; bottom: number };
};

class NotificationStacks extends React.Component<StacksProps> {
    private readonly items = new Map<string, HTMLDivElement>();

    private getItem(id: string) {
        let node = this.items.get(id);
        if (!node) {
            node = document.createElement('div');
            node.className = styles.item;
            this.items.set(id, node);
        }
        return node;
    }

    // При переносе карточки React продолжает рендерить её в тот же DOM-узел.
    // Браузеры без moveBefore могут сбросить фокус при перемещении этого узла.
    getSnapshotBeforeUpdate() {
        const active = document.activeElement;
        return active instanceof HTMLElement && Array.from(this.items.values()).some((node) => node.contains(active))
            ? active
            : null;
    }

    componentDidUpdate(_previous: StacksProps, _state: unknown, active: HTMLElement | null) {
        const current = new Set(this.props.messages.map(({ id }) => id));
        this.items.forEach((_node, id) => {
            if (!current.has(id)) this.items.delete(id);
        });

        if (active?.isConnected && document.activeElement === document.body) {
            active.focus({ preventScroll: true });
        }
    }

    private syncStack(stack: HTMLDivElement, messages: StoredNotification[]) {
        const nodes = messages.map((message, index) => {
            const item = this.getItem(message.id);
            const { width } = message.options;
            item.dataset.messagePosition = message.position;
            item.dataset.customWidth = String(width != null && width !== '');
            item.style.inlineSize = typeof width === 'number' ? `${width}px` : width ?? '';
            const before = stack.children.item(index);
            if (before !== item) moveMessageNode(stack, item, before);
            return item;
        });
        Array.from(stack.children).forEach((element) => {
            if (!nodes.some((node) => node === element)) element.remove();
        });
    }

    render() {
        const { messages, compact, managed, space } = this.props;
        const groups = new Map<NotificationPosition, StoredNotification[]>();
        for (const message of messages) {
            const edge = message.position.startsWith('top') ? 'top' : 'bottom';
            const position = compact ? edge : message.position;
            const group = groups.get(position) ?? [];
            group.push(message);
            groups.set(position, group);
        }
        const count = { top: 0, bottom: 0 };
        groups.forEach((_messages, position) => {
            count[position.startsWith('top') ? 'top' : 'bottom'] += 1;
        });

        return (
            <>
                {positions.map((position) => {
                    const positioned = groups.get(position);
                    if (!positioned) return null;

                    const edge = position.startsWith('top') ? 'top' : 'bottom';
                    const configuredMessage = positioned.find(({ options }) => options.stackClassName);
                    const lanes = groups.has(edge) ? 'thirds' : 'halves';
                    return (
                        <MessageStack
                            key={position}
                            className={cls(styles.stack, configuredMessage?.options.stackClassName)}
                            data-position={position}
                            data-split={count[edge] > 1 ? lanes : undefined}
                            data-managed={managed}
                            style={
                                {
                                    '--sdds-core_private-toast-space': `${space[edge] ? space[edge] + 8 : 0}px`,
                                } as React.CSSProperties
                            }
                            syncItems={(node) => this.syncStack(node, positioned)}
                        />
                    );
                })}
                {messages.map((message) =>
                    createPortal(
                        <MessageErrorBoundary
                            revision={message.revision}
                            onError={() => discardNotification(message.id, message.revision)}
                        >
                            <NotificationMessage message={message} />
                        </MessageErrorBoundary>,
                        this.getItem(message.id),
                        message.id,
                    ),
                )}
            </>
        );
    }
}

const NotificationPortal = ({ host, messages }: { host?: HTMLElement | null; messages: StoredNotification[] }) => {
    const latestOrder = messages.reduce((latest, message) => Math.max(latest, message.presentationOrder), 0);
    const portal = useMessagePortal(host, latestOrder);
    const space = useToastStackSpace();
    const [compact, setCompact] = useState(false);
    useIsomorphicLayoutEffect(() => {
        const media = window.matchMedia('(max-width: 48rem)');
        const update = () => setCompact(media.matches);
        update();
        media.addEventListener('change', update);
        return () => media.removeEventListener('change', update);
    }, []);

    return (
        portal &&
        createPortal(
            <NotificationStacks messages={messages} compact={compact} space={space} managed={host !== undefined} />,
            portal,
        )
    );
};

export const NotificationViewport = ({ host }: { host?: HTMLElement | null }) => {
    const managed = host !== undefined;
    const messages = useNotificationStore(managed);
    useIsomorphicLayoutEffect(() => (managed ? registerManagedNotificationViewport() : undefined), [managed]);

    return messages.length ? <NotificationPortal host={host} messages={messages} /> : null;
};
