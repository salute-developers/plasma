import React, { useContext, useRef } from 'react';
import { useDidMountEffect } from 'src/hooks';
import { isArraysEqual } from 'src/utils';

import { keyExists } from '../../../../reducers/treePathReducer';
import { Context } from '../../../../Combobox.context';

import { Props } from './Item.types';
import { ItemRow } from './ItemRow';
import { ItemWrapper, ChildItems } from './Item.styles';

// Узел вложенного дерева: строка и, если узел раскрыт, его потомки.
export const Item: React.FC<Props> = ({ item, pathToItem }) => {
    const { focusedPath, treePath, valueToPathMap } = useContext(Context);

    const ref = useRef<HTMLDivElement | null>(null);

    const pathToValue = valueToPathMap.get(item.value.toString());

    const currentItemDepth = (pathToValue?.length || 0) - 1;

    const isCurrentLevelOpened = keyExists(treePath, pathToValue || []);

    const isFocused = isArraysEqual(pathToItem, focusedPath);

    useDidMountEffect(() => {
        if (isFocused && ref?.current) {
            ref.current.scrollIntoView({
                behavior: 'smooth',
                block: 'center',
                inline: 'center',
            });
        }
    }, [isFocused]);

    return (
        <ItemWrapper>
            <ItemRow
                ref={ref}
                item={item}
                depth={currentItemDepth}
                isOpened={isCurrentLevelOpened}
                isFocused={isFocused}
            />

            {item.items && isCurrentLevelOpened && (
                <ChildItems>
                    {item.items.map((child, index) => {
                        return <Item item={child} key={child.value} pathToItem={[...pathToItem, index]} />;
                    })}
                </ChildItems>
            )}
        </ItemWrapper>
    );
};
