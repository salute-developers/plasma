import React, { ComponentProps, useCallback, MouseEvent, forwardRef } from 'react';
import {
    buttonConfig,
    component,
    mergeConfig,
    buttonClasses,
    buttonTokens,
    makePolymorphic,
} from '@salutejs/plasma-new-hope/emotion';
import styled from '@emotion/styled';

import { config } from './Button.config';

const mergedConfig = mergeConfig(buttonConfig, config);
const ButtonComponent = component(mergedConfig);

export type ButtonProps = ComponentProps<typeof ButtonComponent> & {
    /**
     * Размер зависит от ширины viewport: правила заданы в `responsive` конфига.
     * @experimental
     */
    responsive?: boolean;
};

// INFO: Данное поведение запрошено продуктом
const StyledButton = styled(ButtonComponent)`
    &&.${String(buttonClasses.buttonLoading)} {
        color: var(${buttonTokens.buttonColorActive}, var(${buttonTokens.buttonColor}));
        background: var(${buttonTokens.buttonBackgroundColorActive}, var(${buttonTokens.buttonBackgroundColor}));

        pointer-events: none;
    }
`;

/**
 * Кнопка.
 */
export const Button = makePolymorphic(
    forwardRef<Omit<HTMLButtonElement, 'value'>, ButtonProps>(({ onClick, isLoading, value, ...props }, ref) => {
        const handleClick = useCallback(
            (event: MouseEvent<HTMLButtonElement>) => {
                if (!isLoading) {
                    onClick?.(event);
                }
            },
            [isLoading, onClick],
        );

        // @ts-ignore
        return <StyledButton value={value} ref={ref} onClick={handleClick} isLoading={isLoading} {...props} />;
    }),
    'button',
);
