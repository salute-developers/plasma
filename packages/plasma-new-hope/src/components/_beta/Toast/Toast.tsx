import React, { useEffect, useRef, useState } from 'react';
import { useMergeRefs } from '@floating-ui/react';
import { CloseOutline } from '@salutejs/sdds-icons/24/CloseOutline';
import cls from 'classnames';
import { useIsomorphicLayoutEffect } from 'src/hooks/useIsomorphicLayoutEffect';

import { registerToastCloseButton } from '../Overlay/modalIsolation';
import { useOverlayLayer } from '../Overlay/useOverlayLayer';

import { useToastTimer } from './hooks/useToastTimer';
import { animateToast, TOAST_ENTER_MS, TOAST_EXIT_MS } from './motion';
import { dismissToast, removeToast } from './ToastStore';
import type { StoredToast } from './ToastStore';
import { classes } from './Toast.tokens';
import styles from './Toast.module.css';

export const Toast = ({ toast, inStack }: { toast: StoredToast; inStack: boolean }) => {
    const { id, revision, text, position, closing, options } = toast;
    const {
        id: _id,
        stacking: _stacking,
        position: _position,
        duration,
        role = 'status',
        closeLabel = 'Закрыть',
        onClose,
        hasClose = true,
        hasShadow = true,
        loading = false,
        shape = 'default',
        contentBefore,
        className,
        tabIndex,
        onMouseEnter,
        onMouseLeave,
        onFocus,
        onBlur,
        ...rest
    } = options;

    const [hovered, setHovered] = useState(false);
    const [focused, setFocused] = useState(false);
    const [announcementReady, setAnnouncementReady] = useState(false);
    const [entered, setEntered] = useState(false);
    const previousFocus = useRef<HTMLElement | null>(null);
    const node = useRef<HTMLDivElement>(null);
    const closeButton = useRef<HTMLButtonElement>(null);
    const inStackRef = useRef(inStack);
    const startedEntrance = useRef(false);
    inStackRef.current = inStack;

    const handleClose = () => {
        if (dismissToast(id, revision)) {
            onClose?.();
        }
    };
    const overlay = useOverlayLayer({
        type: 'toast',
        opened: !closing,
        closeOnOutside: false,
        closeOnEscape: false,
        closeOnModal: false,
        onCloseRequest: handleClose,
    });
    const rootRef = useMergeRefs([node, overlay.setRoot]);
    const displacement = position === 'bottom' ? 8 : -8;

    useToastTimer({
        opened: announcementReady && entered && !closing,
        revision,
        duration,
        paused: hovered || focused || loading,
        onClose: handleClose,
    });

    // Скринридер должен получить пустую область объявления до появления текста.
    useEffect(() => setAnnouncementReady(true), []);

    useIsomorphicLayoutEffect(() => {
        // При удалении кнопки в фокусе браузер может не отправить событие blur.
        const element = node.current;
        setFocused(element?.contains(element.ownerDocument.activeElement) ?? false);
    }, [hasClose]);

    useIsomorphicLayoutEffect(() => (closeButton.current ? registerToastCloseButton(closeButton.current) : undefined), [
        hasClose,
    ]);

    useIsomorphicLayoutEffect(() => {
        if (!node.current || closing) {
            return undefined;
        }

        startedEntrance.current = true;
        const animation = animateToast(
            node.current,
            [
                { opacity: 0, transform: `translateY(${displacement}px)` },
                { opacity: 1, transform: 'none' },
            ],
            { duration: TOAST_ENTER_MS, easing: 'ease-out' },
        );

        if (animation) {
            animation.onfinish = () => setEntered(true);
            return () => animation.cancel();
        }

        setEntered(true);
        return undefined;
    }, [displacement]);

    useIsomorphicLayoutEffect(() => {
        if (!closing || !node.current) {
            return undefined;
        }

        const finish = () => removeToast(id, revision);
        if (!startedEntrance.current) {
            // Закрытие до появления карточки не должно на мгновение показать её при выходе.
            finish();
            return undefined;
        }

        const { opacity, transform } = getComputedStyle(node.current);
        const animation = animateToast(
            node.current,
            [
                { opacity, transform },
                { opacity: 0, transform: inStackRef.current ? transform : `translateY(${displacement}px)` },
            ],
            { duration: TOAST_EXIT_MS, easing: 'ease-in', fill: 'forwards' },
        );

        if (animation) {
            animation.onfinish = finish;
            return () => animation.cancel();
        }

        finish();
        return undefined;
    }, [closing, displacement, id, revision]);

    useEffect(() => {
        if (closing) {
            return;
        }

        return () => {
            const target = previousFocus.current;
            const active = document.activeElement;
            const wasFocusedInside = node.current?.contains(active);
            previousFocus.current = null;

            if (target) {
                queueMicrotask(() => {
                    if (
                        target.isConnected &&
                        (document.activeElement === document.body ||
                            (wasFocusedInside && document.activeElement === active))
                    ) {
                        target.focus({ preventScroll: true });
                    }
                });
            }
        };
    }, [closing]);

    return (
        <div
            {...rest}
            ref={rootRef}
            className={cls(styles.root, classes.root, className)}
            tabIndex={closing ? -1 : tabIndex}
            data-closing={closing}
            data-position={position}
            data-shape={shape}
            data-shadow={hasShadow}
            data-overlay-mode={overlay.mode}
            onMouseEnter={(event) => {
                setHovered(true);
                onMouseEnter?.(event);
            }}
            onMouseLeave={(event) => {
                setHovered(false);
                onMouseLeave?.(event);
            }}
            onFocus={(event) => {
                const from = event.relatedTarget;
                if (from instanceof HTMLElement && !event.currentTarget.contains(from)) {
                    previousFocus.current = from;
                }

                setFocused(true);
                onFocus?.(event);
            }}
            onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                    setFocused(false);

                    if (event.relatedTarget) {
                        previousFocus.current = null;
                    }
                }

                onBlur?.(event);
            }}
        >
            <div className={styles.content}>
                {(loading || Boolean(contentBefore) || contentBefore === 0) && (
                    <span className={cls(styles.contentBefore, classes.contentBefore)} aria-hidden="true">
                        {loading ? <span className={cls(styles.loader, classes.loader)} /> : contentBefore}
                    </span>
                )}
                <div className={cls(styles.title, classes.title)} role={closing ? undefined : role} aria-atomic="true">
                    {announcementReady && text}
                </div>
            </div>
            {hasClose && (
                <button
                    ref={closeButton}
                    className={cls(styles.close, classes.close)}
                    type="button"
                    aria-label={closeLabel}
                    tabIndex={closing ? -1 : undefined}
                    onClick={handleClose}
                >
                    <CloseOutline className={styles.closeIcon} aria-hidden="true" />
                </button>
            )}
        </div>
    );
};
