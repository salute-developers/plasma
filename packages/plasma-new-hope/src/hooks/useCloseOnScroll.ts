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

/** @internal */
export const CLOSE_ON_SCROLL_DEFAULT_THRESHOLD = 5;

/**
 * Закрывает окно, если его target-элемент сдвинулся с момента открытия
 * из-за прокрутки больше чем на threshold пикселей.
 * Учитывается только прокрутка контейнеров, внутри которых находится target;
 * прокрутка посторонних блоков игнорируется.
 * Если DOM-узел target заменяется, пока окно открыто, базовая точка
 * снимается заново с нового узла.
 *
 * @internal Только для компонентов ядра. Не реэкспортировать из публичного API.
 */
export const useCloseOnScroll = ({
    enabled,
    opened,
    targetRef,
    threshold = CLOSE_ON_SCROLL_DEFAULT_THRESHOLD,
    onClose,
}: UseCloseOnScrollProps) => {
    const initialRectRef = useRef<DOMRect | null>(null);
    const trackedTargetRef = useRef<Element | null>(null);
    const onCloseRef = useRef(onClose);
    const thresholdRef = useRef(threshold);
    thresholdRef.current = threshold;

    useEffect(() => {
        onCloseRef.current = onClose;
    }, [onClose]);

    useEffect(() => {
        if (!enabled || !opened) {
            initialRectRef.current = null;
            trackedTargetRef.current = null;
            return undefined;
        }

        const adopt = (node: Element) => {
            trackedTargetRef.current = node;
            initialRectRef.current = node.getBoundingClientRect();
        };

        // Узел читается в эффекте: на рендере ref ещё может быть пустым,
        // а к эффекту commit уже заполнил его.
        const existing = targetRef.current;

        if (existing?.isConnected) {
            adopt(existing);
        }

        // Прокрутка не всплывает, поэтому подписка выполняется в фазе capture:
        // так ловятся события прокрутки всех вложенных контейнеров.
        const onScroll = (event: Event) => {
            const { current } = targetRef;

            if (!current?.isConnected) {
                return;
            }

            const scrolled = event.target;

            if (scrolled instanceof Element && !scrolled.contains(current)) {
                return;
            }

            // Узел заменили до этой прокрутки. Точка отсчёта должна быть его позицией,
            // а не позицией предыдущего элемента.
            if (current !== trackedTargetRef.current || !initialRectRef.current) {
                adopt(current);
                return;
            }

            const { top, left } = current.getBoundingClientRect();
            const shift = Math.hypot(left - initialRectRef.current.left, top - initialRectRef.current.top);

            if (shift > thresholdRef.current) {
                initialRectRef.current = null;
                onCloseRef.current();
            }
        };

        document.addEventListener('scroll', onScroll, true);

        return () => {
            document.removeEventListener('scroll', onScroll, true);
        };
    }, [enabled, opened, targetRef]);
};
