import React, { forwardRef, useCallback, useEffect, useRef, useState } from 'react';
import cls from 'classnames';
import { CloseOutline } from '@salutejs/sdds-icons/24/CloseOutline';
import {
    useFloating,
    useInteractions,
    useDismiss,
    useRole,
    FloatingFocusManager,
    FloatingOverlay,
    FloatingPortal,
} from '@floating-ui/react';

import addFocusMixin from '../mixins/addFocus.module.css';
import type { OverlayCloseReason } from '../Overlay';
import { useOverlayCloseLabel, useOverlayContext } from '../Overlay/OverlayContext';
import { OverlayLayerProvider, OverlayOwnerGuard, useOverlayLayer } from '../Overlay/useOverlayLayer';
import { getModalExemptElements } from '../Overlay/modalIsolation';
import { getFloatingPortalProps } from '../Popover/utils';

import type { ModalProps } from './Modal.types';
import { classes } from './Modal.tokens';
import styles from './Modal.module.css';

const ModalContent = forwardRef<HTMLDivElement, ModalProps>((props, ref) => {
    const closeLabel = useOverlayCloseLabel();
    const messageHost = useOverlayContext()?.messageHost;
    const getInsideElements = () => {
        const exempt = getModalExemptElements();
        return messageHost ? [messageHost, ...exempt] : exempt;
    };
    const {
        children,
        opened,
        keepMounted = false,
        role = 'dialog',
        _runtimeProps: { closePosition = 'inner' } = {},
        closePlacement = 'after',
        closeAlign = closePosition === 'outer' ? 'top' : 'topAbsolute',
        className,
        style,
        closeOnOverlayClick = true,
        closeOnEsc = true,
        lockScroll = true,
        onToggle,
        onCloseRequest,
        zIndex = style?.zIndex ?? 1000,
        portal,
        initialFocusRef,
        focusAfterRef,
        'aria-label': ariaLabel,
        'aria-labelledby': ariaLabelledBy,
        'aria-describedby': ariaDescribedBy,
        ...rest
    } = props;

    const handleToggle = (nextOpened: boolean) => {
        if (onToggle) {
            onToggle(nextOpened);
        }
    };

    const handleCloseRequest = (reason: OverlayCloseReason) => {
        if (reason === 'escape' && !closeOnEsc) {
            return;
        }

        const rejected = onCloseRequest?.(reason) === false;

        if ((reason === 'escape' || reason === 'outside' || reason === 'action') && rejected) {
            return;
        }

        handleToggle(false);
    };

    const overlay = useOverlayLayer({
        type: 'modal',
        opened,
        lockScroll,
        modal: true,
        // Подложку модалки обрабатывает сама модалка по click
        closeOnOutside: false,
        onCloseRequest: handleCloseRequest,
    });

    // Зона модалки включает узел портала, чтобы дочерние слои оставались доступны.
    const { setRoot } = overlay;
    const setOverlayNode = useCallback(
        (node: HTMLDivElement | null) => {
            const portalNode = node?.parentElement ?? null;
            // При повторном открытии порядок порталов должен соответствовать порядку открытия окон.
            if (opened && keepMounted && portalNode?.nextElementSibling) {
                portalNode.parentElement?.appendChild(portalNode);
            }
            setRoot(portalNode);
        },
        [setRoot, opened, keepMounted],
    );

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
        onOpenChange: (nextOpened, event, reason) => {
            if (reason === 'escape-key') {
                if (!event?.defaultPrevented) {
                    handleCloseRequest('escape');
                }
                return;
            }
            handleToggle(nextOpened);
        },
    });

    const dismiss = useDismiss(context, {
        escapeKey: closeOnEsc && overlay.mode !== 'managed',
        // Клик по подложке обрабатывается явно, чтобы передать причину `outside`
        outsidePress: false,
    });
    const roleInteraction = useRole(context);

    const { getFloatingProps } = useInteractions([dismiss, roleInteraction]);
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

    const handleOverlayClick = (event: React.MouseEvent<HTMLDivElement>) => {
        if (!closeOnOverlayClick || event.target !== event.currentTarget) {
            return;
        }

        // В Managed верхний дочерний слой закрывает менеджер этим же кликом.
        // React-обработчик срабатывает раньше слушателя менеджера на document, пока слой ещё открыт.
        if (overlay.hasOutsideLayerAbove()) {
            return;
        }

        handleCloseRequest('outside');
    };

    if (!opened && !keepMounted) {
        return null;
    }

    const { width, maxWidth, ...overlayStyle } = style ?? {};

    const closeButton = closePosition !== 'none' && (
        <button
            type="button"
            aria-label={closeLabel}
            className={cls(styles.closeButton, classes.modalCloseButton, addFocusMixin.focus)}
            data-placement={closePlacement}
            data-align={closeAlign}
            onClick={(event) => {
                if (!event.defaultPrevented) {
                    handleCloseRequest('action');
                }
            }}
        >
            <CloseOutline className={cls(styles.closeIcon, classes.modalCloseIcon)} aria-hidden="true" />
        </button>
    );

    return (
        <FloatingPortal {...getPortalProps()}>
            <OverlayLayerProvider id={overlay.layerId} portalRoot={dialogRoot} opened={opened}>
                <FloatingOverlay
                    ref={setOverlayNode}
                    className={cls(styles.overlay, classes.modalOverlay, className)}
                    hidden={!opened}
                    style={{
                        ...overlayStyle,
                        display: opened ? overlayStyle.display : 'none',
                        zIndex: overlay.mode === 'managed' ? undefined : zIndex,
                    }}
                    onClick={handleOverlayClick}
                    data-overlay-mode={overlay.mode}
                    data-backdrop-active={overlay.isTopModal}
                >
                    <FloatingFocusManager
                        context={context}
                        disabled={!opened || !overlay.isRegistered}
                        modal={overlay.isTopModal}
                        initialFocus={initialFocusRef ?? 0}
                        returnFocus={focusAfterRef ?? true}
                        restoreFocus
                        getInsideElements={getInsideElements}
                    >
                        <div
                            ref={setDialogNode}
                            tabIndex={-1}
                            aria-modal="true"
                            {...getFloatingProps({ role })}
                            aria-label={ariaLabel}
                            aria-labelledby={ariaLabelledBy}
                            aria-describedby={ariaDescribedBy}
                            className={cls(styles.root, classes.modalRoot)}
                            style={{ width, maxWidth }}
                            data-close-position={closePosition}
                        >
                            <div className={cls(styles.surface, classes.modalSurface)}>
                                {closePlacement === 'before' && closeButton}
                                <div ref={ref} {...rest} className={cls(styles.content, classes.modalContent)}>
                                    {children}
                                </div>
                                {closePlacement === 'after' && closeButton}
                            </div>
                        </div>
                    </FloatingFocusManager>
                </FloatingOverlay>
            </OverlayLayerProvider>
        </FloatingPortal>
    );
});

export const Modal = forwardRef<HTMLDivElement, ModalProps>((props, ref) => (
    <OverlayOwnerGuard>
        <ModalContent {...props} ref={ref} />
    </OverlayOwnerGuard>
));
