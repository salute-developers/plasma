import React, { forwardRef, useEffect, useRef, useState } from 'react';

import { Notification } from '../Notification/Notification';

import type { ToastProps } from './Toast.types';

/**
 * Короткое сообщение со статусом. Закрывается кнопкой и, если задан `duration`, по таймеру.
 * Таймер останавливается, пока указатель или фокус внутри сообщения.
 */
export const Toast = forwardRef<HTMLDivElement, ToastProps>((props, ref) => {
    const { opened, duration, onClose, onMouseEnter, onMouseLeave, onFocus, onBlur, ...rest } = props;

    const [hovering, setHovering] = useState(false);
    const [focused, setFocused] = useState(false);
    const paused = hovering || focused;

    const onCloseRef = useRef(onClose);
    onCloseRef.current = onClose;

    const remainingRef = useRef(0);
    const startedAtRef = useRef(0);

    useEffect(() => {
        remainingRef.current = duration ?? 0;
    }, [opened, duration]);

    useEffect(() => {
        setHovering(false);
        setFocused(false);
    }, [opened]);

    useEffect(() => {
        if (!opened || duration === undefined || paused) {
            return;
        }

        startedAtRef.current = Date.now();
        const timer = setTimeout(() => onCloseRef.current?.(), remainingRef.current);

        return () => {
            clearTimeout(timer);
            remainingRef.current = Math.max(0, remainingRef.current - (Date.now() - startedAtRef.current));
        };
    }, [opened, duration, paused]);

    return (
        <Notification
            ref={ref}
            opened={opened}
            role="status"
            onClose={onClose}
            onMouseEnter={(event) => {
                setHovering(true);
                onMouseEnter?.(event);
            }}
            onMouseLeave={(event) => {
                setHovering(false);
                onMouseLeave?.(event);
            }}
            onFocus={(event) => {
                setFocused(true);
                onFocus?.(event);
            }}
            onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                    setFocused(false);
                }

                onBlur?.(event);
            }}
            {...rest}
        />
    );
});
