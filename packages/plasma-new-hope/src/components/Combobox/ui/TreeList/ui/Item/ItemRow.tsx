import React, { forwardRef, useContext } from 'react';
import { cx } from 'src/utils';

import { sizeToIconSize } from '../../../../utils';
import { classes } from '../../../../Combobox.tokens';
import { Context } from '../../../../Combobox.context';
import { ItemContent, ItemSelectionIcon } from '../../../ItemView/ItemView';

import { ItemRowProps } from './Item.types';
import { Offset, DisclosureIconWrapper, StyledArrowRight, Wrapper, StyledArrowLeft } from './Item.styles';

export const ItemRow = forwardRef<HTMLDivElement, ItemRowProps>(
    ({ item, depth, isOpened, isFocused, ...ariaProps }, ref) => {
        const { value, disabled } = item;

        const isLeaf = !item?.items;

        const {
            checked,
            multiple,
            size,
            variant,
            renderItem,
            renderSelectionIcon,
            // eslint-disable-next-line @typescript-eslint/ban-ts-comment
            // @ts-ignore
            _checkboxAppearance,
            dispatchTreePath,
            arrowPlacement,
            handleItemClick,
            handleCheckboxChange,
            valueToPathMap,
            singleLine,
        } = useContext(Context);

        const itemDisabled = disabled;
        const disabledClassName = itemDisabled ? classes.dropdownItemIsDisabled : undefined;
        const focusedClass = isFocused ? classes.dropdownItemIsFocused : undefined;
        const withArrowInverse = isOpened ? classes.arrowInverse : undefined;
        const checkedValue = checked.get(item.value) || false;

        const handleClick = (e: React.MouseEvent<HTMLElement>) => {
            if (itemDisabled) return;

            if (!isLeaf) {
                dispatchTreePath({ type: 'toggled_level', value: valueToPathMap.get(value.toString()) || [] });
            }

            if (handleItemClick) {
                handleItemClick(item, e);
            }
        };

        const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            if (itemDisabled) return;

            e.stopPropagation();

            handleCheckboxChange(item);
        };

        const itemSelectionIcon = (
            <ItemSelectionIcon
                checked={checkedValue}
                disabled={itemDisabled}
                multiple={multiple}
                size={size}
                variant={variant}
                renderSelectionIcon={renderSelectionIcon}
                checkboxAppearance={_checkboxAppearance}
                withSelectionSlot={false}
                onChange={handleChange}
            />
        );

        return (
            <Wrapper
                ref={ref}
                className={cx(focusedClass, disabledClassName)}
                onClick={handleClick}
                variant={variant}
                role="treeitem"
                {...ariaProps}
            >
                <Offset depth={depth} />

                {arrowPlacement === 'left' && (
                    <DisclosureIconWrapper visibility={isLeaf ? 'hidden' : 'visible'}>
                        <StyledArrowLeft
                            size={sizeToIconSize(size, variant)}
                            color="inherit"
                            className={withArrowInverse}
                        />
                    </DisclosureIconWrapper>
                )}

                {multiple && itemSelectionIcon}

                {!multiple && arrowPlacement === 'right' && itemSelectionIcon}

                <ItemContent item={item} renderItem={renderItem} singleLine={singleLine} />

                {!multiple && arrowPlacement === 'left' && itemSelectionIcon}

                {arrowPlacement === 'right' && (
                    <DisclosureIconWrapper visibility={isLeaf ? 'hidden' : 'visible'}>
                        <StyledArrowRight
                            size={sizeToIconSize(size, variant)}
                            color="inherit"
                            className={withArrowInverse}
                        />
                    </DisclosureIconWrapper>
                )}
            </Wrapper>
        );
    },
);
