import React, { forwardRef, useEffect, useRef, useState } from 'react';
import { useMergeRefs } from '@floating-ui/react';
import { CloseOutline } from '@salutejs/sdds-icons/24/CloseOutline';
import cls from 'classnames';

import { useIsomorphicLayoutEffect } from '../../../../hooks/useIsomorphicLayoutEffect';
import { useOverlayCloseLabel } from '../../Overlay/OverlayContext';
import { registerNotificationCard } from '../../Overlay/modalIsolation';
import { useOverlayLayer } from '../../Overlay/useOverlayLayer';
import { notificationClasses as classes } from '../Notification.tokens';
import type { ShowNotificationOptions } from '../Notification.types';
import styles from '../Notification.module.css';

type NotificationCardProps = Omit<
    ShowNotificationOptions,
    'position' | 'id' | 'stacking' | 'duration' | 'stackClassName' | 'width'
> & { children: string; closing?: boolean };

export const NotificationCard = forwardRef<HTMLDivElement, NotificationCardProps>((props, ref) => {
    const closeLabel = useOverlayCloseLabel();
    const {
        layout = 'vertical',
        contentOrientation = 'horizontal',
        description,
        contentBefore,
        image,
        actions,
        role = 'status',
        hasClose = true,
        hasShadow = true,
        closing = false,
        onClose,
        children,
        className,
        ...rest
    } = props;

    const overlay = useOverlayLayer({
        type: 'notification',
        opened: !closing,
        closeOnOutside: false,
        closeOnEscape: false,
        closeOnModal: false,
        onCloseRequest: () => onClose?.(),
    });
    const cardRef = useRef<HTMLDivElement>(null);
    const rootRef = useMergeRefs([ref, overlay.setRoot, cardRef]);
    const [announced, setAnnounced] = useState(false);
    const hasImage = React.Children.toArray(image).length > 0;
    const hasMedia = hasImage || React.Children.toArray(contentBefore).length > 0;
    const hasDescription = React.Children.toArray(description).length > 0;
    const media = hasImage ? image : contentBefore;
    const hasActions = React.Children.toArray(actions).length > 0;

    useEffect(() => setAnnounced(true), []);
    useIsomorphicLayoutEffect(
        () => (!closing && cardRef.current ? registerNotificationCard(cardRef.current) : undefined),
        [closing],
    );

    return (
        <div
            {...rest}
            ref={rootRef}
            className={cls(styles.root, classes.root, className)}
            data-overlay-mode={overlay.mode}
            data-layout={layout}
            data-orientation={hasImage && layout === 'vertical' ? 'vertical' : contentOrientation}
            data-image={hasImage}
            data-actions={hasActions}
            data-close={hasClose}
            data-shadow={hasShadow}
            data-closing={closing}
        >
            <div className={styles.content}>
                {hasMedia && (
                    <div
                        className={cls(styles.media, classes.contentBefore)}
                        data-image={hasImage}
                        aria-hidden={hasImage ? undefined : true}
                    >
                        {media}
                    </div>
                )}
                <div className={styles.text} role={closing ? undefined : role} aria-atomic="true">
                    <div className={cls(styles.title, classes.title)}>{announced && children}</div>
                    {hasDescription && (
                        <div className={cls(styles.description, classes.description)}>{announced && description}</div>
                    )}
                </div>
            </div>
            {hasActions && <div className={cls(styles.actions, classes.actions)}>{actions}</div>}
            {hasClose && (
                <button
                    type="button"
                    className={cls(styles.close, classes.close)}
                    aria-label={closeLabel}
                    tabIndex={closing ? -1 : undefined}
                    onClick={onClose}
                >
                    <CloseOutline aria-hidden="true" />
                </button>
            )}
        </div>
    );
});
