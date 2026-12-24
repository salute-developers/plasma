import React, { useRef } from 'react';
import { createPortal } from 'react-dom';
import { useFloatingPortalNode } from '@floating-ui/react';
import { useIsomorphicLayoutEffect } from 'src/hooks/useIsomorphicLayoutEffect';

import { Toast } from './Toast';
import { registerManagedViewport, useToastStore } from './ToastStore';
import type { StoredToast } from './ToastStore';
import type { ToastPosition } from './Toast.types';
import { animateToast, TOAST_ENTER_MS } from './motion';
import styles from './Toast.module.css';

type StackProps = { position: ToastPosition; toasts: StoredToast[]; managed: boolean };

class ToastStack extends React.Component<StackProps> {
    private readonly nodes = React.createRef<HTMLDivElement>();

    private readonly animations = new Map<Element, Animation>();

    getSnapshotBeforeUpdate() {
        // Запоминаем экранные координаты с учётом текущего сдвига, пока React ещё не изменил раскладку.
        return Array.from(
            this.nodes.current?.children ?? [],
            (node) => [node, node.getBoundingClientRect().top] as const,
        );
    }

    componentDidUpdate(_previous: StackProps, _state: unknown, positions: ReadonlyArray<readonly [Element, number]>) {
        this.cancelAnimations();

        const displacements = positions
            .filter(([node]) => node.parentElement === this.nodes.current)
            .map(([node, top]) => ({ node, delta: top - node.getBoundingClientRect().top }));

        displacements.forEach(({ node, delta }) => {
            if (!delta) {
                return;
            }

            const animation = animateToast(node, [{ transform: `translateY(${delta}px)` }, { transform: 'none' }], {
                duration: TOAST_ENTER_MS,
                easing: 'ease-out',
            });

            if (animation) {
                this.animations.set(node, animation);
                animation.onfinish = () => this.animations.delete(node);
            }
        });
    }

    componentWillUnmount() {
        this.cancelAnimations();
    }

    private cancelAnimations() {
        this.animations.forEach((animation) => animation.cancel());
        this.animations.clear();
    }

    render() {
        const { position, toasts, managed } = this.props;

        return (
            <div className={styles.stack} data-position={position} data-managed={managed} ref={this.nodes}>
                {toasts.map((toast) => (
                    <div className={styles.item} key={toast.id}>
                        <Toast toast={toast} inStack={toasts.length > 1} />
                    </div>
                ))}
            </div>
        );
    }
}

const positions: ToastPosition[] = ['top', 'bottom'];

const ToastViewportPortal = ({ host, toasts }: { host?: HTMLElement | null; toasts: StoredToast[] }) => {
    const managed = host !== undefined;
    // Floating UI ждёт появления узла при null и использует body при undefined.
    const portal = useFloatingPortalNode({ root: host });
    const latestRevision = toasts.reduce((latest, toast) => Math.max(latest, toast.revision), 0);
    const lastRevision = useRef(0);

    useIsomorphicLayoutEffect(() => {
        if (portal && latestRevision > lastRevision.current) {
            // Порядок порталов в хосте совпадает с порядком показа слоёв.
            portal.parentElement?.appendChild(portal);
            lastRevision.current = latestRevision;
        }
    }, [portal, latestRevision]);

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
