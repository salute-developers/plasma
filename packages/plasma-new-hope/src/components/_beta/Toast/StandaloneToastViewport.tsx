import React from 'react';
import ReactDOM from 'react-dom';

import { loadReactDOMClient } from '../../../utils/loadReactDOMClient';

import { ToastViewport } from './ToastViewport';

type BoundaryProps = { onError: (error: unknown) => void };

class StandaloneToastErrorBoundary extends React.Component<BoundaryProps, { failed: boolean }> {
    state = { failed: false };

    static getDerivedStateFromError() {
        return { failed: true };
    }

    componentDidCatch(error: Error) {
        // React должен завершить обработку ошибки до размонтирования root.
        queueMicrotask(() => this.props.onError(error));
    }

    render() {
        return this.state.failed ? null : <ToastViewport />;
    }
}

export const mountStandaloneToastViewport = (onRenderError: (error: unknown) => void) => {
    const container = document.createElement('div');
    container.dataset.toastViewport = 'standalone';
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
        const viewport = (
            <StandaloneToastErrorBoundary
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
            />
        );

        if (root) {
            root.render(viewport);
        } else {
            ReactDOM.render(viewport, container);
        }
    } catch (error) {
        dispose();
        throw error;
    }
};
