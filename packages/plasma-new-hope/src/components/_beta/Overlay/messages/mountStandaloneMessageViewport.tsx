import React from 'react';
import ReactDOM from 'react-dom';

import { loadReactDOMClient } from '../../../../utils/loadReactDOMClient';

import { MessageErrorBoundary } from './MessageErrorBoundary';

export const mountStandaloneMessageViewport = (
    viewport: React.ReactElement,
    name: string,
    onRenderError: (error: unknown) => void,
) => {
    const container = document.createElement('div');
    container.setAttribute(`data-${name}-viewport`, 'standalone');
    let unmount: (() => void) | undefined;
    let disposed = false;

    const dispose = () => {
        disposed = true;
        try {
            unmount?.();
        } finally {
            container.remove();
        }
    };

    try {
        const supportsLegacyRoot = Number.parseInt(React.version, 10) < 18;
        const client = supportsLegacyRoot ? undefined : loadReactDOMClient();
        const root = client?.createRoot(container);
        unmount = root ? () => root.unmount() : () => ReactDOM.unmountComponentAtNode(container);

        document.body.appendChild(container);
        const boundedViewport = (
            <MessageErrorBoundary
                onError={(error) => {
                    if (disposed) {
                        return;
                    }

                    try {
                        dispose();
                    } finally {
                        onRenderError(error);
                    }
                }}
            >
                {viewport}
            </MessageErrorBoundary>
        );

        if (root) {
            root.render(boundedViewport);
        } else {
            ReactDOM.render(boundedViewport, container);
        }
    } catch (error) {
        dispose();
        throw error;
    }
};
