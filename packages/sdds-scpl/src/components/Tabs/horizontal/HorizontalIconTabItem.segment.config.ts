import { css, tabsTokens } from '@salutejs/plasma-new-hope/styled-components';

import { config as baseConfig } from './HorizontalIconTabItem.config';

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
                    }
                `,
            ],
            s: [
                baseConfig.variations.size.s,
                css`
                    && {
                        ${tabsTokens.itemBorderRadius}: 0.625rem;
                    }
                `,
            ],
            m: [
                baseConfig.variations.size.m,
                css`
                    && {
                        ${tabsTokens.itemBorderRadius}: 0.75rem;
                    }
                `,
            ],
            l: [
                baseConfig.variations.size.l,
                css`
                    && {
                        ${tabsTokens.itemBorderRadius}: 0.875rem;
                    }
                `,
            ],
        },
        pilled: {
            true: css`
                && {
                    ${tabsTokens.itemBorderRadius}: 1.625rem;
                }
            `,
        },
    },
};
