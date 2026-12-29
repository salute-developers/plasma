import React from 'react';

type Props = { children: React.ReactNode; onError: (error: unknown) => void; revision?: number };
type State = { failed: boolean; revision?: number };

export class MessageErrorBoundary extends React.Component<Props, State> {
    state: State = { failed: false, revision: this.props.revision };

    static getDerivedStateFromProps({ revision }: Props, state: State) {
        return revision === state.revision ? null : { failed: false, revision };
    }

    static getDerivedStateFromError() {
        return { failed: true };
    }

    componentDidCatch(error: Error) {
        const { onError } = this.props;
        // Дожидаемся завершения обработки ошибки перед обновлением очереди или размонтированием root.
        queueMicrotask(() => onError(error));
    }

    render() {
        return this.state.failed ? null : this.props.children;
    }
}
