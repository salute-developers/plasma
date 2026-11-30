import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';

type UseCloseOnScrollProps = {
    /**
     * Включено ли закрытие при прокрутке.
     */
    enabled: boolean;
    /**
     * Раскрыто ли окно.
     */
    opened: boolean;
    /**
     * Ссылка на target-элемент, сдвиг которого отслеживается.
     */
    targetRef: RefObject<Element | null>;
    /**
     * Порог сдвига target-элемента с момента открытия окна, в px.
     */
    threshold?: number;
    /**
     * Колбэк закрытия окна.
     */
    onClose: () => void;
};

export const CLOSE_ON_SCROLL_DEFAULT_THRESHOLD = 5;

/**
 * Закрывает окно, если его target-элемент сдвинулся с момента открытия
 * из-за прокрутки больше чем на threshold пикселей.
 * Учитывается только прокрутка контейнеров, внутри которых находится target;
 * прокрутка посторонних блоков игнорируется.
 */
export const useCloseOnScroll = ({
    enabled,
    opened,
    targetRef,
    threshold = CLOSE_ON_SCROLL_DEFAULT_THRESHOLD,
    onClose,
}: UseCloseOnScrollProps) => {
    const initialRectRef = useRef<DOMRect | null>(null);
    const onCloseRef = useRef(onClose);

    useEffect(() => {
        onCloseRef.current = onClose;
    }, [onClose]);

    useEffect(() => {
        const target = targetRef.current;

        if (!enabled || !opened || !target) {
            initialRectRef.current = null;
            return undefined;
        }

        initialRectRef.current = target.getBoundingClientRect();

        // Прокрутка не всплывает, поэтому подписка выполняется в фазе capture:
        // так ловятся события прокрутки всех вложенных контейнеров.
        const onScroll = (event: Event) => {
            const scrolled = event.target;

            if (scrolled instanceof Element && !scrolled.contains(target)) {
                return;
            }

            const initialRect = initialRectRef.current;

            if (!initialRect) {
                return;
            }

            const { top, left } = target.getBoundingClientRect();
            const shift = Math.hypot(left - initialRect.left, top - initialRect.top);

            if (shift > threshold) {
                onCloseRef.current();
            }
        };

        document.addEventListener('scroll', onScroll, true);

        return () => {
            document.removeEventListener('scroll', onScroll, true);
        };
    }, [enabled, opened, targetRef, threshold]);
};
