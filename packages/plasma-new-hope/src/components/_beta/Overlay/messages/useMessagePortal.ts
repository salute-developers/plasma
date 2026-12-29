import { useRef } from 'react';
import { useFloatingPortalNode } from '@floating-ui/react';

import { useIsomorphicLayoutEffect } from '../../../../hooks/useIsomorphicLayoutEffect';

import { moveMessageNode } from './moveMessageNode';

const presentationOrders = new WeakMap<Element, number>();

export const useMessagePortal = (host: HTMLElement | null | undefined, presentationOrder: number) => {
    // Floating UI ждёт появления узла при null и использует body при undefined.
    const portal = useFloatingPortalNode({ root: host });
    const lastPortal = useRef<HTMLElement | null>(null);

    useIsomorphicLayoutEffect(() => {
        const parent = portal?.parentElement;
        if (!portal || !parent) return;

        if (lastPortal.current === portal && presentationOrder <= (presentationOrders.get(portal) ?? 0)) return;
        lastPortal.current = portal;
        presentationOrders.set(portal, presentationOrder);

        const next = Array.from(parent.children).find(
            (child) => (presentationOrders.get(child) ?? 0) > presentationOrder,
        );
        moveMessageNode(parent, portal, next ?? null);
        if (host && parent.parentElement) {
            moveMessageNode(parent.parentElement, parent);
        }
    }, [host, portal, presentationOrder]);

    return portal;
};
