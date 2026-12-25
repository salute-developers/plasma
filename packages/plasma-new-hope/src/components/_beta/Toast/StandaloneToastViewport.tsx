import React from 'react';
import ReactDOM from 'react-dom';

import { loadReactDOMClient } from '../../../utils/loadReactDOMClient';

import { ToastViewport } from './ToastViewport';

export const mountStandaloneToastViewport = () => {
    const container = document.createElement('div');
    container.dataset.toastViewport = 'standalone';
    let unmount: (() => void) | undefined;

    try {
        const supportsLegacyRoot = Number.parseInt(React.version, 10) < 18;
        const client = supportsLegacyRoot ? undefined : loadReactDOMClient();
        const root = client?.createRoot(container);
        unmount = root ? () => root.unmount() : () => ReactDOM.unmountComponentAtNode(container);

        document.body.appendChild(container);
        const viewport = <ToastViewport />;

        if (root) {
            root.render(viewport);
        } else {
            ReactDOM.render(viewport, container);
        }
    } catch (error) {
        try {
            unmount?.();
        } finally {
            container.remove();
        }
        throw error;
    }
};
