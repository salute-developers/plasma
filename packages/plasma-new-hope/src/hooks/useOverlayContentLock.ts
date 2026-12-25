import { useRef } from 'react';

import { findTabbableDescendants } from '../utils/tabbable';

import { useIsomorphicLayoutEffect } from './useIsomorphicLayoutEffect';

/**
 * Блокирует взаимодействие с контентом в overlay и переносит фокус в меню.
 * При закрытии overlay возвращает фокус, если он был внутри контента.
 */
export const useOverlayContentLock = (active: boolean) => {
    const sidebarRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);

    useIsomorphicLayoutEffect(() => {
        const content = contentRef.current;
        const sidebar = sidebarRef.current;

        if (!content) {
            return undefined;
        }

        if (!active) {
            content.removeAttribute('inert');
            content.removeAttribute('aria-hidden');
            return undefined;
        }

        // React 18 не ставит boolean `inert`, React 19 отбрасывает `inert=""`.
        content.setAttribute('inert', '');
        content.setAttribute('aria-hidden', 'true');

        const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;

        if (sidebar && previouslyFocused && content.contains(previouslyFocused)) {
            const [nextFocusable] = findTabbableDescendants(sidebar);

            (nextFocusable ?? sidebar).focus();
        }

        return () => {
            content.removeAttribute('inert');
            content.removeAttribute('aria-hidden');

            if (previouslyFocused && content.contains(previouslyFocused) && document.contains(previouslyFocused)) {
                previouslyFocused.focus();
            }
        };
    }, [active]);

    return { sidebarRef, contentRef };
};
