import React, { forwardRef, useState } from 'react';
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
        opened: outerOpened,
        defaultOpened = false,
        closeOnOverlayClick = true,
        onToggle,
        onCloseRequest,
        zIndex = 1000,
        portal,
        // @ts-ignore
        _configClassName,
        ...rest
    } = props;

    const [innerOpened, setInnerOpened] = useState(defaultOpened);

    const opened = outerOpened ?? innerOpened;

    const handleToggle = (nextOpened: boolean) => {
        setInnerOpened(nextOpened);

        if (onToggle) {
            onToggle(nextOpened);
        }
    };

    const overlay = useOverlayLayer({
        type: 'modal',
        opened,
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

    // В Managed проп portal игнорируется: окно всегда идёт в хост OverlayProvider.
    const portalProps = overlay.mode === 'managed' ? { root: overlay.host } : getFloatingPortalProps(portal);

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
        <FloatingPortal {...portalProps}>
            <OverlayLayerProvider id={overlay.layerId}>
                <FloatingOverlay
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
