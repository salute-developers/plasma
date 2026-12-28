import { css, tabsTokens } from '@salutejs/plasma-new-hope/styled-components';

import { config as horizontalConfig } from '../horizontal/HorizontalTabs.segment.config';

import { config as baseConfig } from './VerticalTabs.config';

export const config = {
    ...baseConfig,
    defaults: horizontalConfig.defaults,
    variations: {
        ...baseConfig.variations,
        pilled: horizontalConfig.variations.pilled,
        size: {
            xs: [
                baseConfig.variations.size.xs,
                css`
                    ${tabsTokens.tabsBorderRadius}: 0.625rem;
                `,
            ],
            s: [
                baseConfig.variations.size.s,
                css`
                    ${tabsTokens.tabsBorderRadius}: 0.75rem;
                `,
            ],
            m: [
                baseConfig.variations.size.m,
                css`
                    ${tabsTokens.tabsBorderRadius}: 0.875rem;
                `,
            ],
            l: [
                baseConfig.variations.size.l,
                css`
                    ${tabsTokens.tabsBorderRadius}: 1rem;
                `,
            ],
        },
        view: {
            filled: [
                ...horizontalConfig.variations.view.filled,
                css`
                    ${tabsTokens.tabsDividerWidth}: 0;
                `,
            ],
        },
    },
};
