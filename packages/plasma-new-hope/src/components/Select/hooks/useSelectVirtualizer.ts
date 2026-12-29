import { useEffect, useRef } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';

import { useSelectContext } from '../Select.context';

export const useSelectVirtualizer = (count: number) => {
    const parentRef = useRef<HTMLDivElement>(null);
    const { focusedPath } = useSelectContext();
    const virtualizer = useVirtualizer({
        count,
        getScrollElement: () => parentRef.current,
        estimateSize: () => 48,
    });

    useEffect(() => {
        const [index] = focusedPath;

        // У ещё не смонтированной опции не сработает scrollIntoView из Item.
        if (
            index >= 0 &&
            index < virtualizer.options.count &&
            !virtualizer.getVirtualItems().some((row) => row.index === index)
        ) {
            virtualizer.scrollToIndex(index);
        }
    }, [focusedPath, virtualizer]);

    return { parentRef, virtualizer };
};
