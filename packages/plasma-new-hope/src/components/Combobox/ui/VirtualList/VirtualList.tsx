import React, { useRef, useCallback, useImperativeHandle, CSSProperties } from 'react';
import type { ReactNode, UIEvent, Key, Ref } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { getHeightAsNumber } from 'src/utils';

import { tokens } from '../../Combobox.tokens';
import { VirtualScrollContainer } from '../../Combobox.styles';

export interface VirtualListApi {
    scrollToIndex: (index: number) => void;
}

interface Props<T> {
    items: T[];
    renderItem: (item: T, index: number) => ReactNode;
    listMaxHeight?: CSSProperties['height'];
    onScroll?: (e: UIEvent<HTMLElement>) => void;
    estimateSize?: number;
    rowGap?: string;
    // Стабильный ключ строки. Нужен, когда индексы строк меняются без изменения самих элементов.
    getItemKey?: (item: T, index: number) => Key;
    apiRef?: Ref<VirtualListApi>;
}

export function VirtualList<T>({
    items,
    listMaxHeight,
    onScroll,
    estimateSize = 48,
    renderItem,
    rowGap = `var(${tokens.listGap}, 0)`,
    getItemKey,
    apiRef,
}: Props<T>) {
    const parentRef = useRef<HTMLDivElement>(null);

    // Ссылка на функцию должна меняться только вместе с items,
    // иначе виртуализатор пересчитывает измерения всех строк на каждый рендер.
    const getVirtualItemKey = useCallback((index: number) => (getItemKey ? getItemKey(items[index], index) : index), [
        items,
        getItemKey,
    ]);

    const virtualizer = useVirtualizer({
        count: items.length,
        getScrollElement: () => parentRef.current,
        estimateSize: () => estimateSize,
        getItemKey: getItemKey ? getVirtualItemKey : undefined,
    });

    useImperativeHandle(
        apiRef,
        () => ({
            scrollToIndex: (index) => virtualizer.scrollToIndex(index, { align: 'auto' }),
        }),
        [virtualizer],
    );

    const virtualItems = virtualizer.getVirtualItems();

    return (
        <VirtualScrollContainer
            ref={parentRef}
            style={{
                height: 'auto',
                maxHeight: getHeightAsNumber(listMaxHeight),
                overflowY: 'auto',
            }}
            onScroll={onScroll}
        >
            <div
                style={{
                    height: virtualizer.getTotalSize(),
                    width: '100%',
                    position: 'relative',
                }}
            >
                <div
                    style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        transform: `translateY(${virtualItems[0]?.start ?? 0}px)`,
                    }}
                >
                    {virtualItems.map((virtualRow) => (
                        <div
                            key={virtualRow.key as React.Key}
                            data-index={virtualRow.index}
                            ref={virtualizer.measureElement}
                            style={{
                                paddingBottom: virtualRow.index < items.length - 1 ? rowGap : undefined,
                            }}
                        >
                            {renderItem(items[virtualRow.index], virtualRow.index)}
                        </div>
                    ))}
                </div>
            </div>
        </VirtualScrollContainer>
    );
}
