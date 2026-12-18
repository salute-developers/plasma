import React, { forwardRef } from 'react';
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
import { getFloatingPortalProps } from '../Popover/utils';

import type { ModalProps } from './Modal.types';
import styles from './Modal.module.css';

export const Modal = forwardRef<HTMLDivElement, ModalProps>((props, ref) => {
    const {
        children,
        opened,
        closeOnOverlayClick = true,
        lockScroll = true,
        onToggle,
        onCloseRequest,
        zIndex = 1000,
        portal,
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
        onCloseRequest: (reason) => {
            if (
                (reason === 'escape' || reason === 'outside' || reason === 'action') &&
                onCloseRequest?.(reason) === false
            ) {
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
        escapeKey: overlay.mode !== 'managed',
        // Клик по подложке обрабатывается явно, чтобы передать причину `outside`
        outsidePress: false,
    });
    const role = useRole(context, { role: 'dialog' });

    const { getFloatingProps } = useInteractions([dismiss, role]);

    const handleOverlayClick = (event: React.MouseEvent<HTMLDivElement>) => {
        if (!closeOnOverlayClick || event.target !== event.currentTarget) {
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
            <OverlayLayerProvider id={overlay.layerId}>
                <FloatingOverlay
                    // Зона модалки — узел портала: вложенные порталы потомков лежат рядом с подложкой
                    ref={(node) => overlay.setRoot(node?.parentElement ?? null)}
                    className={styles.overlay}
                    style={{ zIndex: overlay.mode === 'managed' ? undefined : zIndex }}
                    onClick={handleOverlayClick}
                    data-overlay-mode={overlay.mode}
                >
                    <FloatingFocusManager context={context}>
                        <div
                            ref={refs.setFloating}
                            aria-modal="true"
                            {...getFloatingProps()}
                            className={cls(styles.root, _configClassName)}
                        >
                            <div ref={ref} {...rest}>
                                {children}
                            </div>
                        </div>
                    </FloatingFocusManager>
                </FloatingOverlay>
            </OverlayLayerProvider>
        </FloatingPortal>
    );
});
