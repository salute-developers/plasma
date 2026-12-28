import {
    flip,
    shift,
    size,
    useFloating,
    FloatingPortal,
    offset as offsetMiddleware,
    autoUpdate,
    limitShift,
} from '@floating-ui/react';
import type { MiddlewareState } from '@floating-ui/react';
import React, { forwardRef, useEffect, useRef } from 'react';
import { safeUseId } from 'src/utils';

import { getPlacement } from './utils';
import type { FloatingPopoverProps } from './Select.types';
import { classes, privateTokens } from './Select.tokens';

// TODO: #2003
const LIST_PADDING = 2;
const VERTICAL_BOUNDARY_PADDING = { top: 4, bottom: 4 };
const HEIGHT_ROUNDING_OFFSET = 1;
const flipMiddleware = flip();

const getScrollContainer = (floating: HTMLElement) =>
    Array.from(floating.querySelectorAll<HTMLElement>(`.${classes.scrollContainer}`)).find(
        (list) => list.closest('[data-select-popover]') === floating,
    );

const autoUpdatePopover = (observeContent: boolean): typeof autoUpdate => (reference, floating, update) => {
    let frame = 0;
    const cleanup = autoUpdate(reference, floating, update, { elementResize: false });
    if (typeof ResizeObserver === 'undefined') {
        return cleanup;
    }

    // size меняет высоту при flip; обновление вне delivery ResizeObserver не создаёт цикл уведомлений.
    const scheduleUpdate = () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(update);
    };
    const resizeObserver = new ResizeObserver(scheduleUpdate);
    const referenceElement = reference instanceof Element ? reference : reference.contextElement;
    const observedChildren = new Set<Element>();
    let mutationObserver: MutationObserver | undefined;

    resizeObserver.observe(floating);
    if (referenceElement) {
        resizeObserver.observe(referenceElement);
    }

    if (observeContent) {
        const observeListChildren = () => {
            const children = new Set(Array.from(getScrollContainer(floating)?.children || []));
            let changed = false;

            observedChildren.forEach((child) => {
                if (!children.has(child)) {
                    resizeObserver.unobserve(child);
                    observedChildren.delete(child);
                    changed = true;
                }
            });
            children.forEach((child) => {
                if (!observedChildren.has(child)) {
                    resizeObserver.observe(child, { box: 'border-box' });
                    observedChildren.add(child);
                    changed = true;
                }
            });

            return changed;
        };

        // При уже сжатом popup растёт содержимое, а не внешний блок: строки или spacer виртуального списка.
        observeListChildren();
        if (typeof MutationObserver !== 'undefined') {
            mutationObserver = new MutationObserver(() => {
                if (observeListChildren()) {
                    scheduleUpdate();
                }
            });
            mutationObserver.observe(floating, { childList: true, subtree: true });
        }
    }

    return () => {
        cleanup();
        resizeObserver.disconnect();
        mutationObserver?.disconnect();
        observedChildren.clear();
        cancelAnimationFrame(frame);
    };
};

const FloatingPopover = forwardRef<HTMLDivElement, FloatingPopoverProps>(
    (
        {
            target,
            children,
            opened,
            onToggle,
            placement,
            portal,
            listWidth,
            zIndex,
            isInner,
            offset,
            shift: outsideShift = false,
            flip: outsideFlip = false,
        },
        ref,
    ) => {
        const overflowFallbackRef = useRef<{ el: HTMLElement; sticky: boolean } | null>(null);

        useEffect(() => {
            if (!opened) {
                overflowFallbackRef.current = null;
            }
        }, [opened]);

        const { refs, floatingStyles } = useFloating({
            whileElementsMounted: autoUpdatePopover(outsideFlip),
            placement: getPlacement(placement),
            open: opened,
            middleware: [
                offsetMiddleware({
                    mainAxis: isInner ? LIST_PADDING * 2 : offset?.[1] || 0,
                    alignmentAxis: isInner ? -LIST_PADDING : offset?.[0] || 0,
                }),
                outsideShift &&
                    shift({
                        padding: VERTICAL_BOUNDARY_PADDING,
                        limiter: limitShift(),
                    }),
                outsideFlip && {
                    ...flipMiddleware,
                    fn(state: MiddlewareState) {
                        const { elements, rects, placement: currentPlacement } = state;
                        const scrollContainer = getScrollContainer(elements.floating);
                        const limit = scrollContainer?.parentElement;

                        if (!scrollContainer || !limit) {
                            return flipMiddleware.fn(state);
                        }

                        const { maxHeight } = getComputedStyle(limit);
                        const listMaxHeight = maxHeight.endsWith('px') ? parseFloat(maxHeight) : Infinity;
                        const nonScrollableHeight = elements.floating.offsetHeight - scrollContainer.offsetHeight;
                        const naturalHeight =
                            Math.min(scrollContainer.scrollHeight, listMaxHeight) + nonScrollableHeight;
                        const height = Math.max(rects.floating.height, naturalHeight);
                        const extraHeight = height - rects.floating.height;
                        const [side, alignment] = currentPlacement.split('-');
                        let extraTop = 0;

                        if (side === 'top' || ((side === 'left' || side === 'right') && alignment === 'end')) {
                            extraTop = extraHeight;
                        } else if ((side === 'left' || side === 'right') && !alignment) {
                            extraTop = extraHeight / 2;
                        }

                        // flip должен видеть естественную высоту, даже когда size уже сжал список.
                        // Не меняем DOM и scrollTop; сохраняем привязку top/end к краю reference.
                        return flipMiddleware.fn({
                            ...state,
                            y: state.y - extraTop,
                            rects: { ...rects, floating: { ...rects.floating, height } },
                        });
                    },
                },
                size({
                    padding: VERTICAL_BOUNDARY_PADDING,
                    apply({ rects, elements, availableHeight }) {
                        Object.assign(elements.floating.style, {
                            width:
                                listWidth ||
                                `${isInner ? rects.reference.width + LIST_PADDING * 2 : rects.reference.width}px`,
                        });

                        const scrollContainer = getScrollContainer(elements.floating);

                        if (scrollContainer) {
                            // Оставляем место для padding, beforeList и afterList; скроллится только список.
                            const nonScrollableHeight = elements.floating.offsetHeight - scrollContainer.offsetHeight;
                            // clientHeight и координаты Floating UI округляются независимо друг от друга.
                            // Запас в 1px не даёт popup создать дробный overflow у scroll-контейнера.
                            const maxHeight = Math.max(
                                0,
                                Math.floor(availableHeight - nonScrollableHeight) - HEIGHT_ROUNDING_OFFSET,
                            );

                            const firstItem = scrollContainer.querySelector<HTMLElement>('[role="treeitem"]');
                            const stickySelectAll = scrollContainer.querySelector<HTMLElement>(
                                ':scope > [data-select-all-sticky]',
                            );
                            const stickyHeight = stickySelectAll?.offsetHeight || 0;
                            const minHeight = (firstItem?.offsetHeight || rects.reference.height) + stickyHeight;
                            if (overflowFallbackRef.current?.el !== elements.floating) {
                                overflowFallbackRef.current = {
                                    el: elements.floating,
                                    sticky: !outsideFlip && maxHeight < minHeight,
                                };
                            }

                            // Без flip фиксируем fallback до закрытия только при нехватке места уже в момент открытия.
                            // Временное уменьшение доступной области не должно отключать ограничение навсегда.
                            const preserveOverflow =
                                maxHeight < minHeight || (!outsideFlip && overflowFallbackRef.current.sticky);
                            scrollContainer.style.scrollPaddingTop = stickyHeight ? `${stickyHeight}px` : '';
                            scrollContainer.style.setProperty(
                                privateTokens.availableHeight,
                                preserveOverflow ? 'initial' : `${maxHeight}px`,
                            );
                        }
                    },
                }),
            ],
        });

        const wrappedId = safeUseId();

        const handleClick = () => {
            if (onToggle) {
                onToggle(!opened);
            }
        };

        // Проверка на target. Это может быть как ReactNode, так и функция, в которую пробрасывается ref.
        // Это нужно для более тонкой настройки reference-элемента, вокруг которого и будет позиционироваться выпадашка.
        // Пример: когда в Textfield под инпутом находится helperText (или еще что-либо),
        // но выпадающий список должен позиционироваться непосредственно возле самого инпута.
        const isTargetAsFunction = typeof target === 'function';

        return (
            <div ref={ref} id={wrappedId} style={{ position: 'relative' }}>
                <div
                    ref={isTargetAsFunction ? undefined : refs.setReference}
                    onClick={isTargetAsFunction ? undefined : handleClick}
                >
                    {typeof target === 'function' ? target(refs.setReference) : target}
                </div>

                {opened && (
                    // root - принимает ref контейнера портала.
                    // id - если есть портал - не используется, если портала нет - подставляется 'wrappedId'.
                    <FloatingPortal {...getFloatingPortalProps(portal, wrappedId)}>
                        <div
                            ref={refs.setFloating}
                            data-select-popover=""
                            style={{ ...floatingStyles, zIndex: zIndex || 1000 }}
                        >
                            {children}
                        </div>
                    </FloatingPortal>
                )}
            </div>
        );
    },
);

type FloatingPortalReturnedProps = {
    root?: React.RefObject<HTMLElement | null>;
    id?: string;
};

// root - принимает ref контейнера портала.
// id - если есть портал - не используется, если портала нет - подставляется 'wrappedId'.
const getFloatingPortalProps = (
    portal: FloatingPopoverProps['portal'],
    wrappedId: string,
): FloatingPortalReturnedProps => {
    if (!portal) {
        return { id: wrappedId };
    }

    if (typeof portal === 'string') {
        return { id: portal };
    }

    return { root: portal };
};

export { FloatingPopover };
