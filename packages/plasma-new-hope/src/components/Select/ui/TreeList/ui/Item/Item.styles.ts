import styled from 'styled-components';
import { addFocus, applyEllipsis } from 'src/mixins';
import { component, mergeConfig } from 'src/engines';
import type { SelectProps } from 'src/components/Select';
import { CSSProperties } from 'react';

import { classes, tokens, constants } from '../../../../Select.tokens';
import { checkboxConfig, checkboxTokens } from '../../../../../Checkbox';
import { cellConfig, cellTokens, cellClasses } from '../../../../../Cell';
import { indicatorConfig, indicatorTokens } from '../../../../../Indicator';
import { IconDisclosureRightCentered, IconDone } from '../../../../../_Icon';

export const ItemWrapper = styled.div``;

const mergedCheckboxConfig = mergeConfig(checkboxConfig);
const Checkbox = component(mergedCheckboxConfig);

const mergedCellConfig = mergeConfig(cellConfig);
const Cell = component(mergedCellConfig);

const mergedIndicatorConfig = mergeConfig(indicatorConfig);
const Indicator = component(mergedIndicatorConfig);

// TODO: #1548
export const StyledCell = styled(Cell)`
    ${cellTokens.cellTitleColor}: var(${constants.cellTitleColor});
    ${cellTokens.cellBackgroundColor}: var(${constants.cellBackgroundColor});
    ${cellTokens.cellPadding}: var(${tokens.cellPadding});
    ${cellTokens.cellPaddingLeftContent}: var(${tokens.cellPaddingLeftContent});
    ${cellTokens.cellPaddingContent}: var(${tokens.cellPaddingContent});
    ${cellTokens.cellPaddingRightContent}: var(${tokens.cellPaddingRightContent});
    ${cellTokens.cellTextboxGap}: var(${tokens.cellTextboxGap});
    ${cellTokens.cellGap}: var(${tokens.cellGap});
    ${cellTokens.cellTitleFontFamily}: var(${tokens.cellTitleFontFamily});
    ${cellTokens.cellTitleFontSize}: var(${tokens.cellTitleFontSize});
    ${cellTokens.cellTitleFontStyle}: var(${tokens.cellTitleFontStyle});
    ${cellTokens.cellTitleFontWeight}: var(${tokens.cellTitleFontWeight});
    ${cellTokens.cellTitleLetterSpacing}: var(${tokens.cellTitleLetterSpacing});
    ${cellTokens.cellTitleLineHeight}: var(${tokens.cellTitleLineHeight});

    flex: 1;
    min-width: 0;

    & * {
        min-width: 0;
    }

    &.${classes.singleLineMode} .cell-textbox-title {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        min-width: 0;
    }
`;

export const StyledCheckbox = styled(Checkbox)`
    ${checkboxTokens.triggerSize}: var(${tokens.checkboxTriggerSize});
    ${checkboxTokens.triggerBorderRadius}: var(${tokens.checkboxTriggerBorderRadius});
    ${checkboxTokens.fillColor}: var(${tokens.checkboxFillColor});
    ${checkboxTokens.iconColor}: var(${tokens.checkboxIconColor});
    ${checkboxTokens.triggerBorderWidth}: var(${tokens.checkboxTriggerBorderWidth});
    ${checkboxTokens.triggerBorderColor}: var(${tokens.checkboxTriggerBorderColor});
    ${checkboxTokens.triggerBorderCheckedColor}: var(${tokens.checkboxTriggerBorderCheckedColor});
`;

export const StyledIndicator = styled(Indicator)`
    ${indicatorTokens.size}: var(${tokens.indicatorSize});
    ${indicatorTokens.color}: var(${tokens.itemIconColor});
`;

// TODO: Удалить после поддержки JS переменных в конфиге компонент
export const sizeMap: Record<string, string> = {
    xs: '1rem',
    s: '1.5rem',
};

export const StyledArrowLeft = styled(IconDisclosureRightCentered)`
    width: ${({ size = 'xs' }) => `var(${tokens.disclosureIconSize}, ${sizeMap[size]})`};
    height: ${({ size = 'xs' }) => `var(${tokens.disclosureIconSize}, ${sizeMap[size]})`};

    &.${classes.arrowInverse} {
        transform: rotate(90deg);
    }
`;

export const StyledArrowRight = styled(IconDisclosureRightCentered)`
    width: ${({ size = 'xs' }) => `var(${tokens.disclosureIconSize}, ${sizeMap[size]})`};
    height: ${({ size = 'xs' }) => `var(${tokens.disclosureIconSize}, ${sizeMap[size]})`};
    transform: rotate(90deg);

    &.${classes.arrowInverse} {
        transform: rotate(-90deg);
    }
`;

export const StyledIconDone = styled(IconDone)`
    width: ${({ size = 'xs' }) => `var(${tokens.disclosureIconSize}, ${sizeMap[size]})`};
    height: ${({ size = 'xs' }) => `var(${tokens.disclosureIconSize}, ${sizeMap[size]})`};
`;

export const DisclosureIconWrapper = styled.div<{ visibility: CSSProperties['visibility'] }>`
    line-height: 0;
    color: var(${tokens.disclosureNestedIconColor}, var(${tokens.disclosureIconColor}));
    visibility: ${({ visibility }) => visibility || 'visible'};

    &:hover {
        color: var(${tokens.disclosureNestedIconColorHover}, var(${tokens.disclosureIconColorHover}));
    }
`;

export const IconWrapper = styled.div<{ variant: SelectProps['variant'] }>`
    display: flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: ${({ variant }) => `var(${variant === 'tight' ? tokens.itemIconSizeTight : tokens.itemIconSize})`};
    height: ${({ variant }) => `var(${variant === 'tight' ? tokens.itemIconSizeTight : tokens.itemIconSize})`};
    line-height: 0;
    color: var(${tokens.itemIconColor});
`;

export const StyledText = styled.div<{ color?: string }>`
    ${applyEllipsis()};
    flex: 1;
    min-width: 0;

    /* Сжимаем только корень разметки renderItem и содержимое Cell, чтобы длинный текст не выходил за пункт.
       Остальные вложенные элементы renderItem сохраняют min-width: auto и не сжимаются. */
    & > *,
    & .${cellClasses.cellRoot} * {
        min-width: 0;
    }
`;

export const Wrapper = styled.div<{ variant: SelectProps['variant'] }>`
    display: flex;
    align-items: center;
    gap: var(${tokens.itemGap});
    min-height: var(${tokens.itemHeight});
    margin: 0;
    box-sizing: content-box;
    padding: ${({ variant }) => `var(${variant === 'tight' ? tokens.itemPaddingTight : tokens.itemPadding})`};
    font-family: var(${tokens.fontFamily});
    font-size: var(${tokens.fontSize});
    font-style: var(${tokens.fontStyle});
    font-weight: var(${tokens.fontWeight});
    letter-spacing: var(${tokens.fontLetterSpacing});
    line-height: var(${tokens.fontLineHeight});
    background-color: var(${constants.itemBackground});
    color: var(--text-primary);
    border-radius: calc(var(${tokens.borderRadius}) - 0.125rem - var(${tokens.dropdownBorderWidth}, 0rem));
    user-select: none;
    background-clip: padding-box;

    &:hover:not(.${classes.dropdownItemIsDisabled}) {
        cursor: pointer;
        background-color: var(${tokens.itemBackgroundHover});
    }

    &.${classes.dropdownItemIsActive} {
        background-color: var(${tokens.itemBackgroundHover});
    }

    &.${classes.dropdownItemIsDisabled} {
        opacity: ${constants.opacity};
        cursor: not-allowed;
    }

    :focus {
        outline: none;
    }

    ${addFocus({
        outlineSize: '0',
        outlineOffset: '0',
        outlineColor: `var(${constants.focusColor})`,
        outlineRadius: `calc(var(${tokens.borderRadius}) - 0.125rem - var(${tokens.dropdownBorderWidth}, 0rem))`,
        hasTransition: false,
        customFocusRules: `
            &.${classes.dropdownItemIsFocused}:before {
                outline: none;
                box-shadow: inset 0 0 0 0.0625rem var(${constants.focusColor});
            }
        `,
    })};
`;

export const StyledCheckboxWrapper = styled.span``;

export const ChildItems = styled.div``;

export const Offset = styled.div<{ depth: number }>`
    width: calc(${({ depth }) => depth || 0} * var(${tokens.itemTreeOffsetWidth}));
    flex: none;
    margin-right: calc(var(${tokens.itemGap}) * -1);
`;
