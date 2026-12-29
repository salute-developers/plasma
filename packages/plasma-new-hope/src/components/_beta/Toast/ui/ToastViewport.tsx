import React, { useState } from 'react';
import { createPortal } from 'react-dom';

import { useIsomorphicLayoutEffect } from '../../../../hooks/useIsomorphicLayoutEffect';
import { MessageStack } from '../../Overlay/messages/MessageStack';
import { useReserveToastSpace } from '../../Overlay/messages/toastStackSpace';
import { useMessagePortal } from '../../Overlay/messages/useMessagePortal';
import { registerManagedViewport, useToastStore } from '../store/ToastStore';
import type { StoredToast } from '../store/ToastStore';
import type { ToastPosition } from '../Toast.types';
import styles from '../Toast.module.css';

import { Toast } from './Toast';

const positions: ToastPosition[] = ['top', 'bottom'];

const ToastStack = ({
    position,
    toasts,
    managed,
}: {
    position: ToastPosition;
    toasts: StoredToast[];
    managed: boolean;
}) => {
    const [node, setNode] = useState<HTMLDivElement | null>(null);
    useReserveToastSpace(node, position);
    return (
        <MessageStack className={styles.stack} data-position={position} data-managed={managed} stackRef={setNode}>
            {toasts.map((toast) => (
                <div className={styles.item} key={toast.id}>
                    <Toast toast={toast} inStack={toasts.length > 1} />
                </div>
            ))}
        </MessageStack>
    );
};

const ToastViewportPortal = ({ host, toasts }: { host?: HTMLElement | null; toasts: StoredToast[] }) => {
    const managed = host !== undefined;
    const latestOrder = toasts.reduce((latest, toast) => Math.max(latest, toast.presentationOrder), 0);
    const portal = useMessagePortal(host, latestOrder);

    return (
        portal &&
        createPortal(
            positions.map((position) => {
                const positioned = toasts.filter((toast) => toast.position === position);

                return positioned.length ? (
                    <ToastStack key={position} position={position} toasts={positioned} managed={managed} />
                ) : null;
            }),
            portal,
        )
    );
};

export const ToastViewport = ({ host }: { host?: HTMLElement | null }) => {
    const managed = host !== undefined;
    const toasts = useToastStore(managed);

    useIsomorphicLayoutEffect(() => (managed ? registerManagedViewport() : undefined), [managed]);

    // Пустой портал может получить aria-hidden при открытии модалки между показами.
    return toasts.length ? <ToastViewportPortal host={host} toasts={toasts} /> : null;
};
