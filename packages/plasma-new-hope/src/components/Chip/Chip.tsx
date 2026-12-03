import React, { forwardRef, MouseEvent } from 'react';
import type { CSSProperties } from 'react';
import { GRADIENT_TEXT_CLASS } from 'src/utils/constants';
import cls from 'classnames';

import type { RootProps } from '../../engines';
import { convertRoundnessMatrix } from '../../utils/roundness';
import { IconClose } from '../_Icon/Icons/IconClose';

import { base as viewCSS } from './variations/_view/base';
import { base as sizeCSS } from './variations/_size/base';
import { base as disabledCSS } from './variations/_disabled/base';
import { base as readonlyCSS } from './variations/_readonly/base';
import { base as focusedCSS } from './variations/_focused/base';
import { base as pilledCSS } from './variations/_pilled/base';
import type { ChipProps, CustomColorStates } from './Chip.types';
import { StyledContentClear, StyledContentLeft, StyledContentMain, StyledContentRight, base } from './Chip.styles';
import { classes, privateTokens, tokens } from './Chip.tokens';

const getColorStates = (color?: string | CustomColorStates): CustomColorStates =>
    typeof color === 'string' ? { default: color } : color || {};

export const chipRoot = (Root: RootProps<HTMLButtonElement, ChipProps>) =>
    forwardRef<HTMLButtonElement, ChipProps>((props, ref) => {
        const {
            children,
            text,
            contentLeft,
            contentRight,
            contentClearButton,
            hasClear = true,
            size,
            className,
            onClear,
            onClick,
            onClickClose,
            pilled = false,
            pin,
            readOnly = false,
            disabled = false,
            customColor,
            customBackgroundColor,
            style,
            // @ts-ignore
            _forceChipManipulationWithReadonly,
            // @ts-ignore
            chipClickArea,
            ...rest
        } = props;

        const txt = !text && typeof children === 'string' ? children : text;
        const pilledClass = pilled ? classes.pilled : undefined;
        const color = getColorStates(customColor);
        const background = getColorStates(customBackgroundColor);

        const chipBorderRadius = pin
            ? convertRoundnessMatrix(pin, `var(${tokens.borderRadius})`, `var(${tokens.pilledBorderRadius})`)
            : `var(${pilled ? tokens.pilledBorderRadius : tokens.borderRadius})`;

        const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
            // TODO: #1547
            // eslint-disable-next-line no-underscore-dangle
            if (disabled || (readOnly && !_forceChipManipulationWithReadonly)) {
                return;
            }

            onClick?.(event);
        };

        const handleClickClose = (event: MouseEvent<HTMLDivElement>) => {
            if (disabled || (readOnly && !_forceChipManipulationWithReadonly) || !onClickClose) {
                return;
            }

            event.stopPropagation();
            onClickClose(event);

            if (onClear) {
                onClear();
            }
        };

        return (
            <Root
                type="button"
                ref={ref}
                className={cls(pilledClass, classes.chipItem, className, {})}
                tabIndex={readOnly ? -1 : 0}
                onClick={handleClick}
                disabled={disabled}
                readOnly={!disabled && readOnly && !_forceChipManipulationWithReadonly}
                size={size}
                style={
                    {
                        ...style,
                        [privateTokens.computedBorderRadius]: chipBorderRadius,
                        [privateTokens.customColor]: color.default,
                        [privateTokens.customColorHover]: color.hover,
                        [privateTokens.customColorActive]: color.active,
                        [privateTokens.customBackground]: background.default,
                        [privateTokens.customBackgroundHover]: background.hover,
                        [privateTokens.customBackgroundActive]: background.active,
                    } as CSSProperties
                }
                {...rest}
            >
                {contentLeft && <StyledContentLeft>{contentLeft}</StyledContentLeft>}
                {txt ? <StyledContentMain className={GRADIENT_TEXT_CLASS}>{txt}</StyledContentMain> : children}
                {contentRight && <StyledContentRight hasClear={hasClear}>{contentRight}</StyledContentRight>}
                {hasClear &&
                    (contentClearButton || (
                        <StyledContentClear onClick={handleClickClose}>
                            <IconClose sizeCustomProperty={tokens.closeIconSize} color="inherit" />
                        </StyledContentClear>
                    ))}
            </Root>
        );
    });

export const chipConfig = {
    name: 'Chip',
    tag: 'button',
    layout: chipRoot,
    // INFO: Вариация, которую раскладка не передаёт корню: пересечения сопоставляют её по пропу компонента.
    options: { intersectionsByComponentProps: ['pilled'] },
    base,
    variations: {
        view: {
            css: viewCSS,
        },
        size: {
            css: sizeCSS,
        },
        disabled: {
            css: disabledCSS,
            attrs: true,
        },
        readOnly: {
            css: readonlyCSS,
            attrs: true,
        },
        focused: {
            css: focusedCSS,
        },
        pilled: {
            css: pilledCSS,
            attrs: true,
        },
    },
    defaults: {
        view: 'default',
        size: 'm',
    },
};
