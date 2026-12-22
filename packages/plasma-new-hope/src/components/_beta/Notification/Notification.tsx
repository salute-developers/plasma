import React, { forwardRef } from 'react';
import { FloatingPortal, useMergeRefs } from '@floating-ui/react';

import { useOverlayLayer } from '../Overlay/useOverlayLayer';

import type { NotificationProps } from './Notification.types';

/**
 * Немодальное сообщение. Не забирает фокус, не закрывается кликом снаружи и по Escape
 * и остаётся открытым при открытии Modal в OverlayProvider.
 */
export const Notification = forwardRef<HTMLDivElement, NotificationProps>((props, ref) => {
    const { opened, role = 'status', closeLabel = 'Закрыть', onClose, children, ...rest } = props;

    const overlay = useOverlayLayer({
        type: 'notification',
        opened,
        closeOnOutside: false,
        closeOnEscape: false,
        closeOnModal: false,
        onCloseRequest: () => onClose?.(),
    });
    const rootRef = useMergeRefs([ref, overlay.setRoot]);

    if (!opened) {
        return null;
    }

    return (
        <FloatingPortal root={overlay.mode === 'managed' ? overlay.host : undefined}>
            <div ref={rootRef} role={role} data-overlay-mode={overlay.mode} {...rest}>
                {children}
                <button type="button" onClick={onClose}>
                    {closeLabel}
                </button>
            </div>
        </FloatingPortal>
    );
});
