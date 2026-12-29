import React, { FC } from 'react';

import {
    IconWrapper,
    StyledCell,
    StyledCheckbox,
    StyledCheckboxWrapper,
    Wrapper as ItemWrapper,
} from '../Inner/ui/Item/Item.styles';
import type { SelectAllProps, SelectProps } from '../../Select.types';

import { Divider, Wrapper, DividerWrapper } from './SelectAll.styles';

export const SelectAll: FC<{
    variant: SelectProps['variant'];
    selectAllOptions: SelectAllProps;
}> = ({ variant, selectAllOptions }) => (
    <Wrapper
        variant={variant}
        onClick={selectAllOptions?.onClick}
        sticky={selectAllOptions?.sticky}
        data-select-all-sticky={selectAllOptions.sticky || undefined}
    >
        <ItemWrapper variant={variant}>
            <IconWrapper variant={variant}>
                <StyledCheckboxWrapper onClick={(e) => e.preventDefault()}>
                    <StyledCheckbox
                        checked={selectAllOptions?.checked}
                        indeterminate={selectAllOptions?.indeterminate}
                        appearance="default"
                    />
                </StyledCheckboxWrapper>
            </IconWrapper>

            <StyledCell title={selectAllOptions?.label || 'Выбрать всё'} />
        </ItemWrapper>

        <DividerWrapper>
            <Divider variant={variant} />
        </DividerWrapper>
    </Wrapper>
);
