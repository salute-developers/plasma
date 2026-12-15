import React, { CSSProperties } from 'react';

import { useSelectVirtualizer } from '../../hooks/useSelectVirtualizer';
import { tokens, classes } from '../../Select.tokens';
import { ListHeightLimit, VirtualScrollContainer } from '../../Select.styles';
import type { ItemOption } from '../../Select.types';
import { Item } from '../Inner/ui';

interface Props {
    items: ItemOption[];
    listMaxHeight?: CSSProperties['height'];
    onScroll?: (e: React.UIEvent<HTMLElement>) => void;
}

export const VirtualList: React.FC<Props> = ({ items, listMaxHeight, onScroll }) => {
    const { parentRef, virtualizer } = useSelectVirtualizer(items.length);
    const virtualItems = virtualizer.getVirtualItems();

    return (
        <ListHeightLimit virtual listMaxHeight={listMaxHeight}>
            <VirtualScrollContainer ref={parentRef} className={classes.scrollContainer} onScroll={onScroll}>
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
        </ListHeightLimit>
    );
};
