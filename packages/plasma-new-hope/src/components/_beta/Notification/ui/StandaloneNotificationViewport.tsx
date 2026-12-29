import React from 'react';

import { mountStandaloneMessageViewport } from '../../Overlay/messages/mountStandaloneMessageViewport';

import { NotificationViewport } from './NotificationViewport';

export const mountStandaloneNotificationViewport = (onRenderError: (error: unknown) => void) =>
    mountStandaloneMessageViewport(<NotificationViewport />, 'notification', onRenderError);
