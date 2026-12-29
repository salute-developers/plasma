import { css, tabsTokens } from '@salutejs/plasma-new-hope/styled-components';

import { config as baseConfig } from './HorizontalTabs.config';

export const config = {
    ...baseConfig,
    defaults: {
        view: 'filled',
        size: 'xs',
    },
    variations: {
        ...baseConfig.variations,
        view: {
            filled: [
                baseConfig.variations.view.filled,
                css`
                    ${tabsTokens.tabsPadding}: 0.125rem;
                `,
            ],
        },
        size: {
            xs: [
                baseConfig.variations.size.xs,
                css`
                    && {
                        ${tabsTokens.tabsBorderRadius}: 0.625rem;
                    }
                `,
            ],
            s: [
                baseConfig.variations.size.s,
                css`
                    && {
                        ${tabsTokens.tabsBorderRadius}: 0.75rem;
                    }
                `,
            ],
            m: [
                baseConfig.variations.size.m,
                css`
                    && {
                        ${tabsTokens.tabsBorderRadius}: 0.875rem;
                    }
                `,
            ],
            l: [
                baseConfig.variations.size.l,
                css`
                    && {
                        ${tabsTokens.tabsBorderRadius}: 1rem;
                    }
                `,
            ],
        },
    },
};
