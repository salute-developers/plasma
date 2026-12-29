import React from 'react';

import { NotificationViewport } from '../../Notification/ui/NotificationViewport';
import { ToastViewport } from '../../Toast/ui/ToastViewport';

export const MessageViewports = ({ host }: { host: HTMLElement | null }) => (
    <>
        <ToastViewport host={host} />
        <NotificationViewport host={host} />
    </>
);
