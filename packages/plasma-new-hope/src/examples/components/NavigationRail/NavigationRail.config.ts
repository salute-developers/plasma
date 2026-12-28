import { css } from 'styled-components';

import { navigationRailTokens } from '../../../components/NavigationRail';

export const config = {
    defaults: {
        view: 'default',
        size: 's',
    },
    variations: {
        view: {
            default: css`
                ${navigationRailTokens.color}: var(--text-primary);
                ${navigationRailTokens.sidebarBoxShadow}: var(--shadow-down-soft-s);
                ${navigationRailTokens.sidebarPadding}: 1.25rem 0.75rem 0.75rem 0.75rem;
                ${navigationRailTokens.sidebarBackground}: var(--surface-solid-card);
                ${navigationRailTokens.scrollbarColor}: var(--surface-transparent-tertiary);

                ${navigationRailTokens.sectionColor}: var(--text-tertiary-active);
                ${navigationRailTokens.sectionHeaderGap}: 0.75rem;

                ${navigationRailTokens.menuItemGap}: 0.75rem;
                ${navigationRailTokens.menuItemPadding}: 0.75rem;
                ${navigationRailTokens.menuItemBorderRadius}: 0.625rem;
                ${navigationRailTokens.menuItemSelectedColor}: var(--surface-transparent-secondary);
                ${navigationRailTokens.menuItemHoverColor}: var(--surface-transparent-secondary-hover);
                ${navigationRailTokens.menuItemDisabledOpacity}: 0.4;
                ${navigationRailTokens.menuItemIndicatorSize}: 0.5rem;
                ${navigationRailTokens.menuItemIndicatorColor}: var(--surface-solid-default);

                ${navigationRailTokens.dividerColor}: var(--surface-transparent-tertiary);
                ${navigationRailTokens.dividerHeight}: 1px;

                ${navigationRailTokens.overlayBackground}: var(--surface-transparent-secondary);

                ${navigationRailTokens.counterBorderRadius}: 1rem;
                ${navigationRailTokens.counterBackground}: var(--surface-solid-default);
                ${navigationRailTokens.counterColor}: var(--surface-solid-card);
                ${navigationRailTokens.counterFontFamily}: var(--plasma-typo-body-xxs-font-family);
                ${navigationRailTokens.counterFontSize}: var(--plasma-typo-body-xxs-font-size);
                ${navigationRailTokens.counterFontStyle}: var(--plasma-typo-body-xxs-font-style);
                ${navigationRailTokens.counterFontWeight}: var(--plasma-typo-body-xxs-font-weight);
                ${navigationRailTokens.counterLetterSpacing}: var(--plasma-typo-body-xxs-letter-spacing);
                ${navigationRailTokens.counterLineHeight}: var(--plasma-typo-body-xxs-line-height);
            `,
        },
        size: {
            s: css`
                ${navigationRailTokens.iconSize}: 1rem;
                ${navigationRailTokens.iconContainerSize}: 1.5rem;
                ${navigationRailTokens.menuItemFontSize}: 0.875rem;
                ${navigationRailTokens.sidebarWidth}: 300px;
                ${navigationRailTokens.sidebarWidthClosed}: 2.5rem;
                ${navigationRailTokens.sectionHeaderHeight}: 2.5rem;
                ${navigationRailTokens.sectionPadding}: 0.6875rem 0.75rem;
                ${navigationRailTokens.sectionHeaderGap}: 0.625rem;
                ${navigationRailTokens.sectionBorderRadius}: 0.75rem;
                ${navigationRailTokens.sectionIconSize}: 1rem;
                ${navigationRailTokens.sectionFontSize}: var(--plasma-typo-body-s-font-size);
                ${navigationRailTokens.sectionFontFamily}: var(--plasma-typo-body-s-font-family);
                ${navigationRailTokens.sectionFontStyle}: var(--plasma-typo-body-s-font-style);
                ${navigationRailTokens.sectionFontWeight}: var(--plasma-typo-body-s-font-weight);
                ${navigationRailTokens.sectionLetterSpacing}: var(--plasma-typo-body-s-letter-spacing);
                ${navigationRailTokens.sectionLineHeight}: var(--plasma-typo-body-s-line-height);
                ${navigationRailTokens.iconMargin}: 0;
                ${navigationRailTokens.menuItemPadding}: 0.6875rem 0.75rem 0.6875rem 0.5rem;
                ${navigationRailTokens.menuItemGap}: 0.375rem;
                ${navigationRailTokens.menuItemFontFamily}: var(--plasma-typo-body-s-font-family);
                ${navigationRailTokens.menuItemFontStyle}: var(--plasma-typo-body-s-font-style);
                ${navigationRailTokens.menuItemFontWeight}: var(--plasma-typo-body-s-font-weight);
                ${navigationRailTokens.menuItemFontLetterSpacing}: var(--plasma-typo-body-s-letter-spacing);
                ${navigationRailTokens.menuItemFontLineHeight}: var(--plasma-typo-body-s-line-height);
                ${navigationRailTokens.menuItemContentLeftSize}: 1.5rem;
                ${navigationRailTokens.menuItemContentLeftMargin}: 0.375rem;
                ${navigationRailTokens.dividerMargin}: 0.5rem;
                ${navigationRailTokens.counterHeight}: 1rem;
                ${navigationRailTokens.counterPadding}: 0 0.25rem;
                ${navigationRailTokens.counterOffset}: -0.25rem;
            `,
            m: css`
                ${navigationRailTokens.iconSize}: 1.5rem;
                ${navigationRailTokens.iconContainerSize}: 2.25rem;
                ${navigationRailTokens.menuItemFontSize}: 1rem;
                ${navigationRailTokens.sidebarWidth}: 300px;
                ${navigationRailTokens.sidebarWidthClosed}: 3rem;
                ${navigationRailTokens.sectionHeaderHeight}: 3rem;
                ${navigationRailTokens.sectionPadding}: 0.625rem 0.75rem;
                ${navigationRailTokens.sectionBorderRadius}: 0.75rem;
                ${navigationRailTokens.sectionIconSize}: 1.5rem;
                ${navigationRailTokens.sectionFontSize}: var(--plasma-typo-body-m-font-size);
                ${navigationRailTokens.sectionFontFamily}: var(--plasma-typo-body-m-font-family);
                ${navigationRailTokens.sectionFontStyle}: var(--plasma-typo-body-m-font-style);
                ${navigationRailTokens.sectionFontWeight}: var(--plasma-typo-body-m-font-weight);
                ${navigationRailTokens.sectionLetterSpacing}: var(--plasma-typo-body-m-letter-spacing);
                ${navigationRailTokens.sectionLineHeight}: var(--plasma-typo-body-m-line-height);
                ${navigationRailTokens.iconMargin}: 0;
                ${navigationRailTokens.menuItemPadding}: 0.75rem 0.75rem 0.75rem 0.375rem;
                ${navigationRailTokens.menuItemGap}: 0.5rem;
                ${navigationRailTokens.menuItemBorderRadius}: 0.75rem;
                ${navigationRailTokens.menuItemFontFamily}: var(--plasma-typo-body-m-font-family);
                ${navigationRailTokens.menuItemFontStyle}: var(--plasma-typo-body-m-font-style);
                ${navigationRailTokens.menuItemFontWeight}: var(--plasma-typo-body-m-font-weight);
                ${navigationRailTokens.menuItemFontLetterSpacing}: var(--plasma-typo-body-m-letter-spacing);
                ${navigationRailTokens.menuItemFontLineHeight}: var(--plasma-typo-body-m-line-height);
                ${navigationRailTokens.menuItemContentLeftSize}: 2.25rem;
                ${navigationRailTokens.menuItemContentLeftMargin}: 0.5rem;
                ${navigationRailTokens.dividerMargin}: 0.625rem;
                ${navigationRailTokens.counterHeight}: 1rem;
                ${navigationRailTokens.counterPadding}: 0 0.25rem;
                ${navigationRailTokens.counterOffset}: -0.125rem;
            `,
            l: css`
                ${navigationRailTokens.iconSize}: 1.5rem;
                ${navigationRailTokens.iconContainerSize}: 2.25rem;
                ${navigationRailTokens.menuItemFontSize}: var(--plasma-typo-body-l-font-size);
                ${navigationRailTokens.sidebarWidth}: 300px;
                ${navigationRailTokens.sidebarWidthClosed}: 3.5rem;
                ${navigationRailTokens.sectionHeaderHeight}: 3rem;
                ${navigationRailTokens.sectionPadding}: 0.625rem 0.75rem;
                ${navigationRailTokens.sectionBorderRadius}: 0.75rem;
                ${navigationRailTokens.sectionIconSize}: 1.5rem;
                ${navigationRailTokens.sectionFontSize}: var(--plasma-typo-body-l-font-size);
                ${navigationRailTokens.sectionFontFamily}: var(--plasma-typo-body-l-font-family);
                ${navigationRailTokens.sectionFontStyle}: var(--plasma-typo-body-l-font-style);
                ${navigationRailTokens.sectionFontWeight}: var(--plasma-typo-body-l-font-weight);
                ${navigationRailTokens.sectionLetterSpacing}: var(--plasma-typo-body-l-letter-spacing);
                ${navigationRailTokens.sectionLineHeight}: var(--plasma-typo-body-l-line-height);
                ${navigationRailTokens.sectionHeaderGap}: 0.75rem;
                ${navigationRailTokens.iconMargin}: 0;
                ${navigationRailTokens.menuItemPadding}: 1rem 1rem 1rem 0.625rem;
                ${navigationRailTokens.menuItemGap}: 1rem;
                ${navigationRailTokens.menuItemBorderRadius}: 0.875rem;
                ${navigationRailTokens.menuItemFontFamily}: var(--plasma-typo-body-l-font-family);
                ${navigationRailTokens.menuItemFontStyle}: var(--plasma-typo-body-l-font-style);
                ${navigationRailTokens.menuItemFontWeight}: var(--plasma-typo-body-l-font-weight);
                ${navigationRailTokens.menuItemFontLetterSpacing}: var(--plasma-typo-body-l-letter-spacing);
                ${navigationRailTokens.menuItemFontLineHeight}: var(--plasma-typo-body-l-line-height);
                ${navigationRailTokens.menuItemContentLeftSize}: 2.25rem;
                ${navigationRailTokens.menuItemContentLeftMargin}: 1rem;
                ${navigationRailTokens.dividerMargin}: 0.75rem;
                ${navigationRailTokens.counterHeight}: 1.25rem;
                ${navigationRailTokens.counterPadding}: 0 0.375rem;
                ${navigationRailTokens.counterOffset}: -0.25rem;
            `,
        },
    },
};
