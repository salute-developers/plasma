import React from 'react';

import { mountStandaloneMessageViewport } from '../../Overlay/messages/mountStandaloneMessageViewport';

import { ToastViewport } from './ToastViewport';

export const mountStandaloneToastViewport = (onRenderError: (error: unknown) => void) =>
    mountStandaloneMessageViewport(<ToastViewport />, 'toast', onRenderError);
