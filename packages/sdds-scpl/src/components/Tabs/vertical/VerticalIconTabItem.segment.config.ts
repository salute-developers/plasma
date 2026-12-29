import { css, tabsTokens } from '@salutejs/plasma-new-hope/styled-components';

import { config as horizontalConfig } from '../horizontal/HorizontalIconTabItem.segment.config';

import { config as baseConfig } from './VerticalIconTabItem.config';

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
                    ${tabsTokens.itemBorderRadius}: 0.5rem;
                `,
            ],
            s: [
                baseConfig.variations.size.s,
                css`
                    ${tabsTokens.itemBorderRadius}: 0.625rem;
                `,
            ],
            m: [
                baseConfig.variations.size.m,
                css`
                    ${tabsTokens.itemBorderRadius}: 0.75rem;
                `,
            ],
            l: [
                baseConfig.variations.size.l,
                css`
                    ${tabsTokens.itemBorderRadius}: 0.875rem;
                `,
            ],
        },
        view: {
            default: [
                horizontalConfig.variations.view.default,
                css`
                    ${tabsTokens.itemSelectedDividerWidth}: 0;
                `,
            ],
        },
    },
};
