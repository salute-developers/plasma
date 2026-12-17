import React, { useRef, CSSProperties } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { getHeightAsNumber } from 'src/utils';

import { tokens, classes } from '../../Select.tokens';
import { getListMaxHeight } from '../../utils';
import { VirtualScrollContainer } from '../../Select.styles';
import type { ItemOption } from '../../Select.types';
import { Item } from '../Inner/ui';

interface Props {
    items: ItemOption[];
    listMaxHeight?: CSSProperties['height'];
    onScroll?: (e: React.UIEvent<HTMLElement>) => void;
}

export const VirtualList: React.FC<Props> = ({ items, listMaxHeight, onScroll }) => {
    const parentRef = useRef<HTMLDivElement>(null);

    const virtualizer = useVirtualizer({
        count: items.length,
        getScrollElement: () => parentRef.current,
        estimateSize: () => 48,
    });

    const virtualItems = virtualizer.getVirtualItems();

    return (
        <VirtualScrollContainer
            ref={parentRef}
            className={classes.scrollContainer}
            style={{
                height: 'auto',
                maxHeight: getListMaxHeight(`${getHeightAsNumber(listMaxHeight)}px`),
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
                                paddingBottom:
                                    virtualRow.index < items.length - 1 ? `var(${tokens.listGap}, 0)` : undefined,
                            }}
                        >
                            <Item
                                item={items[virtualRow.index]}
                                path={['root']}
                                currentLevel={0}
                                index={virtualRow.index}
                                ariaLevel={1}
                            />
                        </div>
                    ))}
                </div>
            </div>
        </VirtualScrollContainer>
    );
};
