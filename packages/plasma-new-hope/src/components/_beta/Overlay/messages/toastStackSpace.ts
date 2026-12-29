import { useState } from 'react';

import { useIsomorphicLayoutEffect } from '../../../../hooks/useIsomorphicLayoutEffect';

type Edge = 'top' | 'bottom';
let space = { top: 0, bottom: 0 };
const listeners = new Set<() => void>();

const publish = (edge: Edge, value: number) => {
    if (space[edge] === value) return;
    space = { ...space, [edge]: value };
    listeners.forEach((listener) => listener());
};

export const useReserveToastSpace = (node: HTMLElement | null, edge: Edge) => {
    useIsomorphicLayoutEffect(() => {
        if (!node) return undefined;

        const measure = () => {
            const rect = node.getBoundingClientRect();
            const obstruction =
                edge === 'top' ? rect.bottom : node.ownerDocument.documentElement.clientHeight - rect.top;
            publish(edge, Math.ceil(obstruction));
        };
        measure();
        const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure);
        observer?.observe(node);
        window.addEventListener('resize', measure);
        return () => {
            observer?.disconnect();
            window.removeEventListener('resize', measure);
            publish(edge, 0);
        };
    }, [node, edge]);
};

export const useToastStackSpace = () => {
    const [snapshot, setSnapshot] = useState(space);
    useIsomorphicLayoutEffect(() => {
        const update = () => setSnapshot(space);
        listeners.add(update);
        update();
        return () => {
            listeners.delete(update);
        };
    }, []);
    return snapshot;
};
