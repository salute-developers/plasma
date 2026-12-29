import React, { useRef } from 'react';
import { useMergeRefs } from '@floating-ui/react';
import { CloseOutline } from '@salutejs/sdds-icons/24/CloseOutline';
import cls from 'classnames';

import { useIsomorphicLayoutEffect } from '../../../../hooks/useIsomorphicLayoutEffect';
import { useOverlayCloseLabel } from '../../Overlay/OverlayContext';
import { registerMessageCloseButton } from '../../Overlay/modalIsolation';
import { useOverlayLayer } from '../../Overlay/useOverlayLayer';
import { useMessageLifecycle } from '../../Overlay/messages/useMessageLifecycle';
import { dismissToast, removeToast } from '../store/ToastStore';
import type { StoredToast } from '../store/ToastStore';
import { classes } from '../Toast.tokens';
import styles from '../Toast.module.css';

export const Toast = ({ toast, inStack }: { toast: StoredToast; inStack: boolean }) => {
    const closeLabel = useOverlayCloseLabel();
    const { id, revision, text, position, closing, options } = toast;
    const {
        id: _id,
        stacking: _stacking,
        position: _position,
        duration,
        role = 'status',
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

    const closeButton = useRef<HTMLButtonElement>(null);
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
    const { node, announcementReady, handlers } = useMessageLifecycle({
        position,
        revision,
        closing,
        duration,
        paused: loading,
        slideOnExit: !inStack,
        onClose: handleClose,
        onExited: () => removeToast(id, revision),
        events: { onMouseEnter, onMouseLeave, onFocus, onBlur },
    });
    const rootRef = useMergeRefs([node, overlay.setRoot]);

    useIsomorphicLayoutEffect(
        () => (!closing && closeButton.current ? registerMessageCloseButton(closeButton.current) : undefined),
        [hasClose, closing],
    );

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
            {...handlers}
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
