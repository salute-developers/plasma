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
import React, { forwardRef, useEffect, useRef } from 'react';
import { safeUseId } from 'src/utils';

import { getPlacement } from './utils';
import type { FloatingPopoverProps } from './Select.types';
import { classes, privateTokens } from './Select.tokens';

// TODO: #2003
const LIST_PADDING = 2;
const VERTICAL_BOUNDARY_PADDING = { top: 4, bottom: 4 };
const HEIGHT_ROUNDING_OFFSET = 1;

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
        const overflowFallbackRef = useRef<HTMLElement | null>(null);

        useEffect(() => {
            if (!opened) {
                overflowFallbackRef.current = null;
            }
        }, [opened]);

        const { refs, floatingStyles } = useFloating({
            whileElementsMounted: autoUpdate,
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
                outsideFlip && flip(),
                size({
                    padding: VERTICAL_BOUNDARY_PADDING,
                    apply({ rects, elements, availableHeight }) {
                        Object.assign(elements.floating.style, {
                            width:
                                listWidth ||
                                `${isInner ? rects.reference.width + LIST_PADDING * 2 : rects.reference.width}px`,
                        });

                        const scrollContainer = Array.from(
                            elements.floating.querySelectorAll<HTMLElement>(`.${classes.scrollContainer}`),
                        ).find((list) => list.closest('[data-select-popover]') === elements.floating);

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
                            const preserveOverflow =
                                maxHeight < minHeight || overflowFallbackRef.current === elements.floating;

                            // Сохраняем fallback до закрытия, иначе сжатие списка сбрасывает scroll страницы по кругу.
                            overflowFallbackRef.current = preserveOverflow ? elements.floating : null;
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
