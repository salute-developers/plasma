import { useEffect, useRef } from 'react';

type MessageTimerOptions = {
    opened: boolean;
    duration?: number;
    revision: number;
    paused: boolean;
    onClose?: () => void;
};

export const useMessageTimer = ({ opened, duration, revision, paused, onClose }: MessageTimerOptions) => {
    const remaining = useRef<number>();
    const close = useRef(onClose);
    close.current = onClose;

    // Повторный показ с тем же id перезапускает отсчёт, даже если duration совпадает.
    useEffect(() => {
        remaining.current = duration !== undefined && Number.isFinite(duration) ? Math.max(0, duration) : undefined;
    }, [opened, duration, revision]);

    useEffect(() => {
        if (!opened || paused || remaining.current === undefined) {
            return;
        }

        const startedAt = performance.now();
        const timer = window.setTimeout(() => {
            remaining.current = undefined;
            close.current?.();
        }, remaining.current);

        return () => {
            window.clearTimeout(timer);

            if (remaining.current !== undefined) {
                remaining.current = Math.max(0, remaining.current - (performance.now() - startedAt));
            }
        };
    }, [opened, duration, revision, paused]);
};
