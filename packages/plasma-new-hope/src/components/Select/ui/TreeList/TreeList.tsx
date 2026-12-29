import React from 'react';
import { isEmpty } from 'src/utils';

import { useSelectVirtualizer } from '../../hooks/useSelectVirtualizer';
import { ListHeightLimit, StyledEmptyState, VirtualScrollContainer } from '../../Select.styles';
import { classes } from '../../Select.tokens';

import { Props } from './TreeList.types';
import { Item } from './ui/Item/Item';
import { ListWrapper, ScrollContainer } from './TreeList.styles';

export const TreeList: React.FC<Props> = ({
    items,
    listMaxHeight,
    onScroll,
    virtual,
    beforeList,
    afterList,
    emptyStateDescription,
}) => {
    if (virtual) {
        return (
            <VirtualTreeList
                items={items}
                listMaxHeight={listMaxHeight}
                onScroll={onScroll}
                beforeList={beforeList}
                afterList={afterList}
                emptyStateDescription={emptyStateDescription}
            />
        );
    }

    return (
        <ListWrapper>
            {beforeList}

            <ListHeightLimit listMaxHeight={listMaxHeight}>
                <ScrollContainer className={classes.scrollContainer} onScroll={onScroll}>
                    {isEmpty(items) ? (
                        <StyledEmptyState
                            className={classes.emptyStateWrapper}
                            description={emptyStateDescription || 'Ничего не найдено'}
                        />
                    ) : (
                        <>
                            {items?.map((item, index) => {
                                return <Item key={index} item={item} pathToItem={[index]} />;
                            })}
                        </>
                    )}
                </ScrollContainer>
            </ListHeightLimit>

            {afterList}
        </ListWrapper>
    );
};

const VirtualTreeList: React.FC<Props> = ({
    items = [],
    listMaxHeight,
    onScroll,
    beforeList,
    afterList,
    emptyStateDescription,
}) => {
    const { parentRef, virtualizer } = useSelectVirtualizer(items.length);
    const virtualItems = virtualizer.getVirtualItems();

    return (
        <ListWrapper>
            {beforeList}

            {isEmpty(items) ? (
                <StyledEmptyState
                    className={classes.emptyStateWrapper}
                    description={emptyStateDescription || 'Ничего не найдено'}
                />
            ) : (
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
                                    >
                                        <Item item={items[virtualRow.index]} pathToItem={[virtualRow.index]} />
                                    </div>
                                ))}
                            </div>
                        </div>
                    </VirtualScrollContainer>
                </ListHeightLimit>
            )}

            {afterList}
        </ListWrapper>
    );
};
