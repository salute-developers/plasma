import React, { forwardRef, useEffect, useRef, useState } from 'react';
import cls from 'classnames';
import {
    useFloating,
    useInteractions,
    useDismiss,
    useRole,
    FloatingFocusManager,
    FloatingOverlay,
    FloatingPortal,
} from '@floating-ui/react';

import { OverlayLayerProvider, useOverlayLayer } from '../Overlay/useOverlayLayer';
import { getLiveRegionElements } from '../Overlay/modalIsolation';
import { getFloatingPortalProps } from '../Popover/utils';

import type { ModalProps } from './Modal.types';
import styles from './Modal.module.css';

export const Modal = forwardRef<HTMLDivElement, ModalProps>((props, ref) => {
    const {
        children,
        opened,
        closeOnOverlayClick = true,
        closeOnEsc = true,
        lockScroll = true,
        onToggle,
        onCloseRequest,
        zIndex = 1000,
        portal,
        initialFocusRef,
        focusAfterRef,
        'aria-label': ariaLabel,
        'aria-labelledby': ariaLabelledBy,
        'aria-describedby': ariaDescribedBy,
        // @ts-ignore
        _configClassName,
        ...rest
    } = props;

    const handleToggle = (nextOpened: boolean) => {
        onToggle?.(nextOpened);
    };

    const overlay = useOverlayLayer({
        type: 'modal',
        opened,
        lockScroll,
        modal: true,
        // Подложку модалки обрабатывает сама модалка по click
        closeOnOutside: false,
        onCloseRequest: (reason) => {
            if (reason === 'escape' && !closeOnEsc) {
                return;
            }

            const rejected = onCloseRequest?.(reason) === false;

            if ((reason === 'escape' || reason === 'outside' || reason === 'action') && rejected) {
                return;
            }

            handleToggle(false);
        },
    });

    const getPortalProps = () => {
        // Вложенная модалка рендерится в портал владельца
        if (overlay.ownerId) {
            return {};
        }

        // В Managed проп portal игнорируется: окно всегда идёт в хост OverlayProvider
        if (overlay.mode === 'managed') {
            return { root: overlay.host };
        }

        return getFloatingPortalProps(portal);
    };

    const { refs, context } = useFloating({
        open: opened,
        onOpenChange: handleToggle,
    });

    const dismiss = useDismiss(context, {
        escapeKey: closeOnEsc && overlay.mode !== 'managed',
        // Клик по подложке обрабатывается явно, чтобы передать причину `outside`
        outsidePress: false,
    });
    const role = useRole(context, { role: 'dialog' });

    const { getFloatingProps } = useInteractions([dismiss, role]);
    const [dialogRoot, setDialogRoot] = useState<HTMLElement | null>(null);
    const wasOpenedRef = useRef(false);
    const focusAfterRefLatest = useRef(focusAfterRef);
    focusAfterRefLatest.current = focusAfterRef;

    // Floating UI возвращает фокус в microtask; если цель исчезла, не оставляем скрытый fallback
    useEffect(() => {
        if (opened) {
            wasOpenedRef.current = true;
            return;
        }

        if (!wasOpenedRef.current) {
            return;
        }

        wasOpenedRef.current = false;

        let cancelled = false;

        queueMicrotask(() => {
            queueMicrotask(() => {
                if (cancelled) {
                    return;
                }

                const active = document.activeElement as HTMLElement | null;
                const lost =
                    !active ||
                    active === document.body ||
                    active === document.documentElement ||
                    !active.isConnected ||
                    (active.getAttribute('aria-hidden') === 'true' && active.tabIndex === -1);

                if (!lost) {
                    return;
                }

                const fallback = focusAfterRefLatest.current?.current;

                if (fallback?.isConnected) {
                    fallback.focus();
                    return;
                }

                const { body } = document;
                const hadTabIndex = body.hasAttribute('tabindex');

                if (!hadTabIndex) {
                    body.tabIndex = -1;
                }

                body.focus();

                if (!hadTabIndex) {
                    body.removeAttribute('tabindex');
                }
            });
        });

        return () => {
            cancelled = true;
        };
    }, [opened]);

    /** Если сфокусированную кнопку удалили, пока окно открыто, браузер уводит фокус на body.
     * Возвращаем его внутрь диалога: на следующую кнопку или на само окно.
     * restoreFocus у Floating UI здесь не срабатывает: он слушает focusout только при заданном reference,
     * а у Modal его нет.
     */
    useEffect(() => {
        if (!opened || !dialogRoot) {
            return;
        }

        const onFocusOut = (event: FocusEvent) => {
            const target = event.target as Node | null;

            queueMicrotask(() => {
                if (!dialogRoot.isConnected || target?.isConnected) {
                    return;
                }

                const active = document.activeElement;

                if (active && active !== document.body && active !== document.documentElement) {
                    return;
                }

                const candidates = dialogRoot.querySelectorAll<HTMLElement>(
                    'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
                );

                for (const candidate of candidates) {
                    candidate.focus();

                    if (document.activeElement === candidate) {
                        return;
                    }
                }

                dialogRoot.focus();
            });
        };

        dialogRoot.addEventListener('focusout', onFocusOut);

        return () => {
            dialogRoot.removeEventListener('focusout', onFocusOut);
        };
    }, [opened, dialogRoot]);

    const setDialogNode = (node: HTMLDivElement | null) => {
        refs.setFloating(node);
        setDialogRoot(node);
    };

    // Floating UI прячет фон через aria-hidden; живые области оставляем в доступной зоне
    const getInsideElements = () => getLiveRegionElements();

    const handleOverlayClick = (event: React.MouseEvent<HTMLDivElement>) => {
        if (!closeOnOverlayClick || event.target !== event.currentTarget) {
            return;
        }

        // В Managed верхний дочерний слой закрывает менеджер этим же кликом.
        // React-обработчик срабатывает раньше слушателя менеджера на document, пока слой ещё открыт.
        if (overlay.hasOutsideLayerAbove()) {
            return;
        }

        if (onCloseRequest?.('outside') === false) {
            return;
        }

        handleToggle(false);
    };

    if (!opened) {
        return null;
    }

    return (
        <FloatingPortal {...getPortalProps()}>
            <OverlayLayerProvider id={overlay.layerId} portalRoot={dialogRoot}>
                <FloatingOverlay
                    // Зона модалки — узел портала: диалог и дочерние слои внутри него остаются доступны
                    ref={(node) => overlay.setRoot(node?.parentElement ?? null)}
                    className={styles.overlay}
                    style={{ zIndex: overlay.mode === 'managed' ? undefined : zIndex }}
                    onClick={handleOverlayClick}
                    data-overlay-mode={overlay.mode}
                >
                    <FloatingFocusManager
                        context={context}
                        initialFocus={initialFocusRef ?? 0}
                        returnFocus={focusAfterRef ?? true}
                        restoreFocus
                        getInsideElements={getInsideElements}
                    >
                        <div
                            ref={setDialogNode}
                            tabIndex={-1}
                            aria-modal="true"
                            {...getFloatingProps()}
                            aria-label={ariaLabel}
                            aria-labelledby={ariaLabelledBy}
                            aria-describedby={ariaDescribedBy}
                            className={cls(styles.root, _configClassName)}
                        >
                            <div ref={ref} {...rest} className={cls(styles.content, rest.className)}>
                                {children}
                            </div>
                        </div>
                    </FloatingFocusManager>
                </FloatingOverlay>
            </OverlayLayerProvider>
        </FloatingPortal>
    );
});
