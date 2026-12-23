import React, { useContext, useEffect, useMemo, useRef } from 'react';
import { isEmpty } from 'src/utils';

import { StyledEmptyState } from '../../Combobox.styles';
import { classes } from '../../Combobox.tokens';
import { Context } from '../../Combobox.context';
import { flattenVisibleTree, getTreePathKey } from '../../utils';
import type { FlatTreeRow } from '../../utils';
import { VirtualList } from '../VirtualList/VirtualList';
import type { VirtualListApi } from '../VirtualList/VirtualList';

import { Props } from './TreeList.types';
import { Item } from './ui/Item/Item';
import { ItemRow } from './ui/Item/ItemRow';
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

            <ScrollContainer listMaxHeight={listMaxHeight} onScroll={onScroll}>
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

            {afterList}
        </ListWrapper>
    );
};

const getRowKey = ({ key }: FlatTreeRow) => key;

const VirtualTreeList: React.FC<Props> = ({
    items = [],
    listMaxHeight,
    onScroll,
    beforeList,
    afterList,
    emptyStateDescription,
}) => {
    const { treePath, focusedPath } = useContext(Context);

    const virtualListRef = useRef<VirtualListApi>(null);

    // Виртуализируется плоский список видимых строк, а не только верхний уровень:
    // иначе раскрытый узел целиком попадает в одну виртуальную строку и монтирует всех потомков.
    const { rows, indexByPath } = useMemo(() => flattenVisibleTree(items, treePath), [items, treePath]);

    const focusedIndex = indexByPath.get(getTreePathKey(focusedPath)) ?? -1;

    // Строка в фокусе может быть не смонтирована, поэтому прокручиваем через виртуализатор.
    // Срабатывает только при перемещении фокуса: раскрытие узла выше меняет индекс строки,
    // но список при этом сдвигаться не должен.
    useEffect(() => {
        if (focusedIndex !== -1) {
            virtualListRef.current?.scrollToIndex(focusedIndex);
        }
    }, [focusedPath]);

    return (
        <ListWrapper>
            {beforeList}

            {isEmpty(items) ? (
                <StyledEmptyState
                    className={classes.emptyStateWrapper}
                    description={emptyStateDescription || 'Ничего не найдено'}
                />
            ) : (
                <VirtualList
                    items={rows}
                    listMaxHeight={listMaxHeight}
                    onScroll={onScroll}
                    rowGap="0"
                    apiRef={virtualListRef}
                    getItemKey={getRowKey}
                    renderItem={({ item, depth, isOpened, setSize, posInSet }, index) => (
                        // Вложенности в DOM нет, поэтому положение строки в дереве описывается атрибутами.
                        <ItemRow
                            item={item}
                            depth={depth}
                            isOpened={isOpened}
                            isFocused={index === focusedIndex}
                            aria-level={depth + 1}
                            aria-setsize={setSize}
                            aria-posinset={posInSet}
                            aria-expanded={item.items ? isOpened : undefined}
                        />
                    )}
                />
            )}

            {afterList}
        </ListWrapper>
    );
};
