import { css, tabsTokens } from '@salutejs/plasma-new-hope/styled-components';

import { config as baseConfig } from './HorizontalTabItem.config';

export const config = {
    ...baseConfig,
    defaults: {
        view: 'default',
        size: 'xs',
    },
    variations: {
        ...baseConfig.variations,
        view: {
            default: [
                baseConfig.variations.view.default,
                css`
                    && {
                        ${tabsTokens.itemMarginLeftFilled}: 0;
                        ${tabsTokens.itemMarginLeft}: 0;
                    }
                `,
            ],
        },
        size: {
            xs: [
                baseConfig.variations.size.xs,
                css`
                    && {
                        ${tabsTokens.itemBorderRadius}: 0.5rem;
                        ${tabsTokens.itemPadding}: 0 0.75rem;
                        ${tabsTokens.itemPaddingPilled}: 0 0.75rem;
                        ${tabsTokens.itemContentPadding}: 0;
                    }
                `,
            ],
            s: [
                baseConfig.variations.size.s,
                css`
                    && {
                        ${tabsTokens.itemBorderRadius}: 0.625rem;
                        ${tabsTokens.itemPadding}: 0 1rem;
                        ${tabsTokens.itemPaddingPilled}: 0 1rem;
                        ${tabsTokens.itemContentPadding}: 0;
                    }
                `,
            ],
            m: [
                baseConfig.variations.size.m,
                css`
                    && {
                        ${tabsTokens.itemBorderRadius}: 0.75rem;
                        ${tabsTokens.itemPadding}: 0 1.25rem;
                        ${tabsTokens.itemPaddingPilled}: 0 1.25rem;
                        ${tabsTokens.itemContentPadding}: 0;
                    }
                `,
            ],
            l: [
                baseConfig.variations.size.l,
                css`
                    && {
                        ${tabsTokens.itemBorderRadius}: 0.875rem;
                        ${tabsTokens.itemPadding}: 0 1.5rem;
                        ${tabsTokens.itemPaddingPilled}: 0 1.5rem;
                        ${tabsTokens.itemContentPadding}: 0;
                    }
                `,
            ],
        },
    },
};
