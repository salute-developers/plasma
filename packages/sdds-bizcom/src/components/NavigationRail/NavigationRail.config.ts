import { css, navigationRailTokens } from '@salutejs/plasma-new-hope/styled-components';
import {
    bodyL,
    bodyM,
    bodyS,
    bodyXXS,
    shadowDownSoftS,
    surfaceSolidCard,
    surfaceSolidDefault,
    surfaceTransparentSecondary,
    surfaceTransparentSecondaryHover,
    surfaceTransparentTertiary,
    textPrimary,
    textTertiaryActive,
} from '@sddsjs/sdds_bizcom';

export const config = {
    defaults: {
        view: 'default',
        size: 's',
    },
    variations: {
        view: {
            default: css`
                ${navigationRailTokens.color}: ${textPrimary};
                ${navigationRailTokens.sidebarBoxShadow}: ${shadowDownSoftS};
                ${navigationRailTokens.sidebarPadding}: 1.25rem 0.75rem 0.75rem 0.75rem;
                ${navigationRailTokens.sidebarBackground}: ${surfaceSolidCard};
                ${navigationRailTokens.scrollbarColor}: ${surfaceTransparentTertiary};

                ${navigationRailTokens.sectionColor}: ${textTertiaryActive};
                ${navigationRailTokens.sectionHeaderGap}: 0.75rem;

                ${navigationRailTokens.menuItemGap}: 0.75rem;
                ${navigationRailTokens.menuItemPadding}: 0.75rem;
                ${navigationRailTokens.menuItemBorderRadius}: 0.625rem;
                ${navigationRailTokens.menuItemSelectedColor}: ${surfaceTransparentSecondary};
                ${navigationRailTokens.menuItemHoverColor}: ${surfaceTransparentSecondaryHover};
                ${navigationRailTokens.menuItemDisabledOpacity}: 0.4;
                ${navigationRailTokens.menuItemIndicatorSize}: 0.5rem;
                ${navigationRailTokens.menuItemIndicatorColor}: ${surfaceSolidDefault};

                ${navigationRailTokens.dividerColor}: ${surfaceTransparentTertiary};
                ${navigationRailTokens.dividerHeight}: 1px;

                ${navigationRailTokens.overlayBackground}: ${surfaceTransparentSecondary};

                ${navigationRailTokens.counterBorderRadius}: 1rem;
                ${navigationRailTokens.counterBackground}: ${surfaceSolidDefault};
                ${navigationRailTokens.counterColor}: ${surfaceSolidCard};
                ${navigationRailTokens.counterFontFamily}: ${bodyXXS.fontFamily};
                ${navigationRailTokens.counterFontSize}: ${bodyXXS.fontSize};
                ${navigationRailTokens.counterFontStyle}: ${bodyXXS.fontStyle};
                ${navigationRailTokens.counterFontWeight}: ${bodyXXS.fontWeight};
                ${navigationRailTokens.counterLetterSpacing}: ${bodyXXS.letterSpacing};
                ${navigationRailTokens.counterLineHeight}: ${bodyXXS.lineHeight};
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
                ${navigationRailTokens.sectionFontSize}: ${bodyS.fontSize};
                ${navigationRailTokens.sectionFontFamily}: ${bodyS.fontFamily};
                ${navigationRailTokens.sectionFontStyle}: ${bodyS.fontStyle};
                ${navigationRailTokens.sectionFontWeight}: ${bodyS.fontWeight};
                ${navigationRailTokens.sectionLetterSpacing}: ${bodyS.letterSpacing};
                ${navigationRailTokens.sectionLineHeight}: ${bodyS.lineHeight};
                ${navigationRailTokens.iconMargin}: 0;
                ${navigationRailTokens.menuItemPadding}: 0.6875rem 0.75rem 0.6875rem 0.5rem;
                ${navigationRailTokens.menuItemGap}: 0.375rem;
                ${navigationRailTokens.menuItemFontFamily}: ${bodyS.fontFamily};
                ${navigationRailTokens.menuItemFontStyle}: ${bodyS.fontStyle};
                ${navigationRailTokens.menuItemFontWeight}: ${bodyS.fontWeight};
                ${navigationRailTokens.menuItemFontLetterSpacing}: ${bodyS.letterSpacing};
                ${navigationRailTokens.menuItemFontLineHeight}: ${bodyS.lineHeight};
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
                ${navigationRailTokens.sectionFontSize}: ${bodyM.fontSize};
                ${navigationRailTokens.sectionFontFamily}: ${bodyM.fontFamily};
                ${navigationRailTokens.sectionFontStyle}: ${bodyM.fontStyle};
                ${navigationRailTokens.sectionFontWeight}: ${bodyM.fontWeight};
                ${navigationRailTokens.sectionLetterSpacing}: ${bodyM.letterSpacing};
                ${navigationRailTokens.sectionLineHeight}: ${bodyM.lineHeight};
                ${navigationRailTokens.iconMargin}: 0;
                ${navigationRailTokens.menuItemPadding}: 0.75rem 0.75rem 0.75rem 0.375rem;
                ${navigationRailTokens.menuItemGap}: 0.5rem;
                ${navigationRailTokens.menuItemBorderRadius}: 0.75rem;
                ${navigationRailTokens.menuItemFontFamily}: ${bodyM.fontFamily};
                ${navigationRailTokens.menuItemFontStyle}: ${bodyM.fontStyle};
                ${navigationRailTokens.menuItemFontWeight}: ${bodyM.fontWeight};
                ${navigationRailTokens.menuItemFontLetterSpacing}: ${bodyM.letterSpacing};
                ${navigationRailTokens.menuItemFontLineHeight}: ${bodyM.lineHeight};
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
                ${navigationRailTokens.menuItemFontSize}: ${bodyL.fontSize};
                ${navigationRailTokens.sidebarWidth}: 300px;
                ${navigationRailTokens.sidebarWidthClosed}: 3.5rem;
                ${navigationRailTokens.sectionHeaderHeight}: 3rem;
                ${navigationRailTokens.sectionPadding}: 0.625rem 0.75rem;
                ${navigationRailTokens.sectionBorderRadius}: 0.75rem;
                ${navigationRailTokens.sectionIconSize}: 1.5rem;
                ${navigationRailTokens.sectionFontSize}: ${bodyL.fontSize};
                ${navigationRailTokens.sectionFontFamily}: ${bodyL.fontFamily};
                ${navigationRailTokens.sectionFontStyle}: ${bodyL.fontStyle};
                ${navigationRailTokens.sectionFontWeight}: ${bodyL.fontWeight};
                ${navigationRailTokens.sectionLetterSpacing}: ${bodyL.letterSpacing};
                ${navigationRailTokens.sectionLineHeight}: ${bodyL.lineHeight};
                ${navigationRailTokens.sectionHeaderGap}: 0.75rem;
                ${navigationRailTokens.iconMargin}: 0;
                ${navigationRailTokens.menuItemPadding}: 1rem 1rem 1rem 0.625rem;
                ${navigationRailTokens.menuItemGap}: 1rem;
                ${navigationRailTokens.menuItemBorderRadius}: 0.875rem;
                ${navigationRailTokens.menuItemFontFamily}: ${bodyL.fontFamily};
                ${navigationRailTokens.menuItemFontStyle}: ${bodyL.fontStyle};
                ${navigationRailTokens.menuItemFontWeight}: ${bodyL.fontWeight};
                ${navigationRailTokens.menuItemFontLetterSpacing}: ${bodyL.letterSpacing};
                ${navigationRailTokens.menuItemFontLineHeight}: ${bodyL.lineHeight};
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
