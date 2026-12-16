import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent, UIEvent } from 'react';

import type { SegmentContextType } from '../SegmentProvider/SegmentProvider.types';
import type { SegmentGroupProps } from '../ui/SegmentGroup/SegmentGroup.types';
import { privateTokens, tokens } from '../tokens';

type UseSegmentLayoutProps = {
    props: SegmentGroupProps;
    selectedSegmentItems: SegmentContextType['selectedSegmentItems'];
    getItemRef: SegmentContextType['getItemRef'];
};

type LayoutMetrics = {
    scrollPosition: number;
    viewportStart: number;
    viewportSize: number;
    availableSize: number;
    contentSize: number;
    startPadding: number;
    endPadding: number;
};

enum Keys {
    end = 35,
    home = 36,
    left = 37,
    right = 39,
}

const SCROLL_TOLERANCE = 1;

export const getChildNodes = (wrapper: HTMLElement | null) => {
    const container = wrapper?.firstElementChild;

    if (!container) {
        return [];
    }

    // Декоративный фон и разделители не участвуют в навигации.
    return (Array.from(container.children) as HTMLElement[]).filter(
        (node) => !node.hasAttribute('data-segment-thumb') && !node.hasAttribute('data-segment-divider'),
    );
};

export const useSegmentLayout = ({ props, selectedSegmentItems, getItemRef }: UseSegmentLayoutProps) => {
    const {
        clip = true,
        stretch,
        orientation = 'horizontal',
        selectionMode,
        disabled = false,
        children,
        size,
        view,
        pilled,
        hasBackground,
        filledBackground,
        hasDivider,
    } = props;
    const scrollRef = useRef<HTMLDivElement>(null);
    const trackRef = useRef<HTMLDivElement>(null);
    const thumbRef = useRef<HTMLDivElement>(null);
    const previousViewportStart = useRef(0);
    const hasPositionedThumb = useRef(false);
    const [firstItemVisible, setFirstItemVisible] = useState(true);
    const [lastItemVisible, setLastItemVisible] = useState(true);

    const canClip = clip && !stretch;
    const isVertical = orientation === 'vertical';
    const isMultipleSelection = (selectionMode ?? 'single') === 'multiple';

    const measureLayout = useCallback((): LayoutMetrics | null => {
        const scrollElement = scrollRef.current;
        const trackElement = trackRef.current;
        const rootElement = scrollElement?.parentElement;

        if (!scrollElement || !trackElement || !rootElement) {
            return null;
        }

        const rootStyle = getComputedStyle(rootElement);
        const scrollStyle = getComputedStyle(scrollElement);
        const rootStartPadding = parseFloat(isVertical ? rootStyle.paddingTop : rootStyle.paddingLeft);
        const rootPadding =
            rootStartPadding + parseFloat(isVertical ? rootStyle.paddingBottom : rootStyle.paddingRight);
        const contentPadding = isVertical
            ? parseFloat(scrollStyle.paddingTop) + parseFloat(scrollStyle.paddingBottom)
            : parseFloat(scrollStyle.paddingLeft) + parseFloat(scrollStyle.paddingRight);

        return {
            scrollPosition: isVertical ? scrollElement.scrollTop : scrollElement.scrollLeft,
            viewportStart: (isVertical ? scrollElement.offsetTop : scrollElement.offsetLeft) - rootStartPadding,
            viewportSize: isVertical ? scrollElement.clientHeight : scrollElement.clientWidth,
            availableSize: (isVertical ? rootElement.clientHeight : rootElement.clientWidth) - rootPadding,
            contentSize: (isVertical ? trackElement.offsetHeight : trackElement.offsetWidth) + contentPadding,
            startPadding: parseFloat(isVertical ? scrollStyle.scrollPaddingTop : scrollStyle.scrollPaddingLeft) || 0,
            endPadding: parseFloat(isVertical ? scrollStyle.scrollPaddingBottom : scrollStyle.scrollPaddingRight) || 0,
        };
    }, [isVertical]);

    const updateArrows = useCallback(() => {
        if (!canClip) {
            setFirstItemVisible(true);
            setLastItemVisible(true);
            return;
        }

        const layout = measureLayout();

        if (!layout) {
            return;
        }

        const { scrollPosition, viewportStart, availableSize, contentSize } = layout;
        // Считаем границы прокрутки относительно всей группы, без места под стрелки.
        const position = scrollPosition - viewportStart;
        const maxPosition = contentSize - availableSize;
        const fits = maxPosition <= SCROLL_TOLERANCE;
        previousViewportStart.current = viewportStart;

        // При резкой прокрутке не даём контенту уйти за край до скрытия стрелки.
        const boundedPosition = Math.max(0, Math.min(position, maxPosition));

        if (!fits && Math.abs(position - boundedPosition) > SCROLL_TOLERANCE) {
            const target = boundedPosition + viewportStart;
            scrollRef.current?.scrollTo(isVertical ? { top: target } : { left: target });
        }

        setFirstItemVisible(fits || position <= SCROLL_TOLERANCE);
        setLastItemVisible(fits || position >= maxPosition - SCROLL_TOLERANCE);
    }, [canClip, isVertical, measureLayout]);

    const scrollToItem = useCallback(
        (direction: 'prev' | 'next') => {
            const scrollElement = scrollRef.current;
            const layout = measureLayout();

            if (disabled || !scrollElement || !layout) {
                return;
            }

            const isNext = direction === 'next';
            const { scrollPosition, viewportSize, startPadding, endPadding } = layout;
            const items = getChildNodes(scrollElement);
            const targetItem = (isNext ? items : items.reverse()).find((item) => {
                const start = isVertical ? item.offsetTop : item.offsetLeft;
                const itemSize = isVertical ? item.offsetHeight : item.offsetWidth;

                return isNext
                    ? start + itemSize > scrollPosition + viewportSize + SCROLL_TOLERANCE
                    : start < scrollPosition - SCROLL_TOLERANCE;
            });

            if (!targetItem) {
                return;
            }

            const start = isVertical ? targetItem.offsetTop : targetItem.offsetLeft;
            const itemSize = isVertical ? targetItem.offsetHeight : targetItem.offsetWidth;
            const position = isNext ? start + itemSize - viewportSize + endPadding : start - startPadding;

            scrollElement.scrollTo(isVertical ? { top: position } : { left: position });
            updateArrows();
        },
        [disabled, isVertical, measureLayout, updateArrows],
    );

    const onKeyDown = useCallback((event: KeyboardEvent<HTMLDivElement>) => {
        const childNodes = getChildNodes(scrollRef.current);
        const index = childNodes.findIndex((child) => document.activeElement === child);
        const minIndex = 0;
        const maxIndex = childNodes.length - 1;
        let nextIndex: number;

        switch (event.keyCode) {
            case Keys.end:
                nextIndex = maxIndex;
                break;
            case Keys.left:
                nextIndex = index > minIndex ? index - 1 : index;
                break;
            case Keys.right:
                nextIndex = index < maxIndex ? index + 1 : index;
                break;
            case Keys.home:
                nextIndex = minIndex;
                break;
            default:
                return;
        }

        if (nextIndex !== index) {
            event.preventDefault();
            childNodes[nextIndex]?.focus();
            childNodes[nextIndex]?.scrollIntoView({ block: 'center', inline: 'center', behavior: 'smooth' });
        }
    }, []);

    const updateThumbPosition = useCallback(() => {
        const thumb = thumbRef.current;

        if (!thumb) {
            return;
        }

        const selectedValue = selectedSegmentItems[0];
        const selectedItem = selectedValue ? getItemRef(selectedValue) : undefined;

        if (!selectedItem) {
            thumb.style.setProperty(privateTokens.thumbOpacity, '0');
            return;
        }

        // Первое позиционирование не должно анимироваться из угла с нулевыми размерами.
        const isFirstPositioning = !hasPositionedThumb.current;

        if (isFirstPositioning) {
            thumb.style.transitionDuration = '0s';
        }

        const itemComputedStyle = getComputedStyle(selectedItem);
        const selectedBackground = itemComputedStyle.getPropertyValue(tokens.itemSelectedBackgroundColor).trim();

        thumb.style.setProperty(privateTokens.thumbOpacity, '1');
        thumb.style.setProperty(privateTokens.thumbX, `${selectedItem.offsetLeft}px`);
        thumb.style.setProperty(privateTokens.thumbY, `${selectedItem.offsetTop}px`);
        thumb.style.setProperty(privateTokens.thumbWidth, `${selectedItem.offsetWidth}px`);
        thumb.style.setProperty(privateTokens.thumbHeight, `${selectedItem.offsetHeight}px`);
        thumb.style.setProperty(privateTokens.thumbBackground, selectedBackground || 'transparent');
        thumb.style.borderRadius = itemComputedStyle.borderRadius;

        if (isFirstPositioning) {
            hasPositionedThumb.current = true;
            requestAnimationFrame(() => {
                if (thumbRef.current) {
                    thumbRef.current.style.transitionDuration = '';
                }
            });
        }
    }, [selectedSegmentItems, getItemRef]);

    const handleScroll = useCallback(
        (event: UIEvent<HTMLElement>) => {
            event.stopPropagation();
            updateArrows();
        },
        [updateArrows],
    );

    const updateThumbRef = useRef(updateThumbPosition);
    const resizeArrowsRef = useRef<(() => void) | null>(null);

    useLayoutEffect(() => {
        updateThumbRef.current = updateThumbPosition;
        updateThumbPosition();
    }, [
        updateThumbPosition,
        isMultipleSelection,
        canClip,
        isVertical,
        children,
        size,
        view,
        pilled,
        hasBackground,
        filledBackground,
        hasDivider,
    ]);

    useLayoutEffect(() => {
        resizeArrowsRef.current = canClip ? updateArrows : null;
        updateArrows();
    }, [canClip, updateArrows]);

    useEffect(() => {
        const scrollElement = scrollRef.current;
        const trackElement = trackRef.current;
        const rootElement = scrollElement?.parentElement;

        if (!scrollElement || !trackElement || !rootElement || typeof ResizeObserver === 'undefined') {
            return undefined;
        }

        let frame: number | undefined;
        const observer = new ResizeObserver(() => {
            // Thumb должен совпадать с сегментом уже в текущем кадре.
            updateThumbRef.current();

            // Появление стрелок меняет размеры наблюдаемых элементов.
            if (!resizeArrowsRef.current || frame !== undefined) {
                return;
            }

            frame = requestAnimationFrame(() => {
                frame = undefined;
                resizeArrowsRef.current?.();
            });
        });

        observer.observe(rootElement);
        observer.observe(scrollElement);
        observer.observe(trackElement);

        return () => {
            observer.disconnect();

            if (frame !== undefined) {
                cancelAnimationFrame(frame);
            }
        };
    }, []);

    // Компенсируем появление и исчезновение левой или верхней стрелки до отрисовки.
    useLayoutEffect(() => {
        const scrollElement = scrollRef.current;

        const wasFirstItemVisible = previousViewportStart.current <= SCROLL_TOLERANCE;

        if (!canClip || !scrollElement || wasFirstItemVisible === firstItemVisible) {
            return;
        }

        const layout = measureLayout();

        if (layout && layout.viewportStart !== previousViewportStart.current) {
            const delta = layout.viewportStart - previousViewportStart.current;
            scrollElement.scrollBy(isVertical ? { top: delta } : { left: delta });
            updateArrows();
        }
    }, [firstItemVisible, canClip, isVertical, measureLayout, updateArrows]);

    return {
        scrollRef,
        trackRef,
        thumbRef,
        canClip,
        isVertical,
        isMultipleSelection,
        firstItemVisible,
        lastItemVisible,
        handleScroll,
        onKeyDown,
        scrollToItem,
    };
};
