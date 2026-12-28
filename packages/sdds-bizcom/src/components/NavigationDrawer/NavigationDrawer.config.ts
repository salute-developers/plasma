import { css, navigationDrawerTokens } from '@salutejs/plasma-new-hope/styled-components';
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
                ${navigationDrawerTokens.color}: ${textPrimary};
                ${navigationDrawerTokens.sidebarBoxShadow}: ${shadowDownSoftS};
                ${navigationDrawerTokens.sidebarPadding}: 1.25rem 0.75rem 0.75rem 0.75rem;
                ${navigationDrawerTokens.sidebarWidth}: 250px;
                ${navigationDrawerTokens.sidebarBackground}: ${surfaceSolidCard};
                ${navigationDrawerTokens.scrollbarColor}: ${surfaceTransparentTertiary};

                ${navigationDrawerTokens.sectionColor}: ${textTertiaryActive};
                ${navigationDrawerTokens.sectionHeaderGap}: 0.75rem;
                ${navigationDrawerTokens.sectionClosedJustifyContent}: center;
                ${navigationDrawerTokens.sectionClosedPadding}: calc(
                    (var(${navigationDrawerTokens.sidebarWidthClosed}) - var(${navigationDrawerTokens.sectionIconSize})) / 2
                );

                ${navigationDrawerTokens.menuItemGap}: 0.75rem;
                ${navigationDrawerTokens.menuItemPadding}: 0.75rem;
                ${navigationDrawerTokens.menuItemClosedJustifyContent}: center;
                ${navigationDrawerTokens.menuItemClosedPadding}: calc(
                    (var(${navigationDrawerTokens.sidebarWidthClosed}) - var(${navigationDrawerTokens.iconContainerSize})) / 2
                );
                ${navigationDrawerTokens.menuItemBorderRadius}: 0.625rem;
                ${navigationDrawerTokens.menuItemSelectedColor}: ${surfaceTransparentSecondary};
                ${navigationDrawerTokens.menuItemHoverColor}: ${surfaceTransparentSecondaryHover};
                ${navigationDrawerTokens.menuItemDisabledOpacity}: 0.4;
                ${navigationDrawerTokens.menuItemIndicatorSize}: 0.5rem;
                ${navigationDrawerTokens.menuItemIndicatorColor}: ${surfaceSolidDefault};

                ${navigationDrawerTokens.iconContainerDisplay}: flex;
                ${navigationDrawerTokens.iconAlignItems}: center;
                ${navigationDrawerTokens.iconJustifyContent}: center;

                ${navigationDrawerTokens.dividerColor}: ${surfaceTransparentTertiary};
                ${navigationDrawerTokens.dividerHeight}: 1px;

                ${navigationDrawerTokens.overlayBackground}: ${surfaceTransparentSecondary};

                ${navigationDrawerTokens.counterBorderRadius}: 1rem;
                ${navigationDrawerTokens.counterBackground}: ${surfaceSolidDefault};
                ${navigationDrawerTokens.counterColor}: ${surfaceSolidCard};
                ${navigationDrawerTokens.counterFontFamily}: ${bodyXXS.fontFamily};
                ${navigationDrawerTokens.counterFontSize}: ${bodyXXS.fontSize};
                ${navigationDrawerTokens.counterFontStyle}: ${bodyXXS.fontStyle};
                ${navigationDrawerTokens.counterFontWeight}: ${bodyXXS.fontWeight};
                ${navigationDrawerTokens.counterLetterSpacing}: ${bodyXXS.letterSpacing};
                ${navigationDrawerTokens.counterLineHeight}: ${bodyXXS.lineHeight};
            `,
        },
        size: {
            s: css`
                ${navigationDrawerTokens.iconSize}: 1rem;
                ${navigationDrawerTokens.iconContainerSize}: 1.5rem;
                ${navigationDrawerTokens.menuItemFontSize}: 0.875rem;
                ${navigationDrawerTokens.sidebarWidthClosed}: 2.5rem;
                ${navigationDrawerTokens.sectionPadding}: 0.5rem 0.75rem;
                ${navigationDrawerTokens.sectionBorderRadius}: 0.75rem;
                ${navigationDrawerTokens.sectionIconSize}: 1rem;
                ${navigationDrawerTokens.sectionFontSize}: ${bodyS.fontSize};
                ${navigationDrawerTokens.sectionFontFamily}: ${bodyS.fontFamily};
                ${navigationDrawerTokens.sectionFontStyle}: ${bodyS.fontStyle};
                ${navigationDrawerTokens.sectionFontWeight}: ${bodyS.fontWeight};
                ${navigationDrawerTokens.sectionLetterSpacing}: ${bodyS.letterSpacing};
                ${navigationDrawerTokens.sectionLineHeight}: ${bodyS.lineHeight};
                ${navigationDrawerTokens.iconMargin}: 0;
                ${navigationDrawerTokens.menuItemPadding}: 0.5625rem 0.75rem 0.5625rem 0.375rem;
                ${navigationDrawerTokens.menuItemGap}: 0.375rem;
                ${navigationDrawerTokens.menuItemBorderRadius}: 0.75rem;
                ${navigationDrawerTokens.menuItemFontFamily}: ${bodyS.fontFamily};
                ${navigationDrawerTokens.menuItemFontStyle}: ${bodyS.fontStyle};
                ${navigationDrawerTokens.menuItemFontWeight}: ${bodyS.fontWeight};
                ${navigationDrawerTokens.menuItemFontLetterSpacing}: ${bodyS.letterSpacing};
                ${navigationDrawerTokens.menuItemFontLineHeight}: ${bodyS.lineHeight};
                ${navigationDrawerTokens.menuItemContentLeftSize}: 1.5rem;
                ${navigationDrawerTokens.menuItemContentLeftMargin}: 0.375rem;
                ${navigationDrawerTokens.dividerMargin}: 0.625rem;
                ${navigationDrawerTokens.counterHeight}: 1rem;
                ${navigationDrawerTokens.counterPadding}: 0 0.125rem;
            `,
            m: css`
                ${navigationDrawerTokens.iconSize}: 1.5rem;
                ${navigationDrawerTokens.iconContainerSize}: 2.25rem;
                ${navigationDrawerTokens.menuItemFontSize}: 1rem;
                ${navigationDrawerTokens.sidebarWidthClosed}: 3rem;
                ${navigationDrawerTokens.sectionPadding}: 0.625rem 0.75rem;
                ${navigationDrawerTokens.sectionBorderRadius}: 0.75rem;
                ${navigationDrawerTokens.sectionIconSize}: 1.5rem;
                ${navigationDrawerTokens.sectionFontSize}: ${bodyM.fontSize};
                ${navigationDrawerTokens.sectionFontFamily}: ${bodyM.fontFamily};
                ${navigationDrawerTokens.sectionFontStyle}: ${bodyM.fontStyle};
                ${navigationDrawerTokens.sectionFontWeight}: ${bodyM.fontWeight};
                ${navigationDrawerTokens.sectionLetterSpacing}: ${bodyM.letterSpacing};
                ${navigationDrawerTokens.sectionLineHeight}: ${bodyM.lineHeight};
                ${navigationDrawerTokens.iconMargin}: 0;
                ${navigationDrawerTokens.menuItemPadding}: 0.75rem 0.875rem 0.75rem 0.375rem;
                ${navigationDrawerTokens.menuItemGap}: 0.5rem;
                ${navigationDrawerTokens.menuItemBorderRadius}: 0.75rem;
                ${navigationDrawerTokens.menuItemFontFamily}: ${bodyM.fontFamily};
                ${navigationDrawerTokens.menuItemFontStyle}: ${bodyM.fontStyle};
                ${navigationDrawerTokens.menuItemFontWeight}: ${bodyM.fontWeight};
                ${navigationDrawerTokens.menuItemFontLetterSpacing}: ${bodyM.letterSpacing};
                ${navigationDrawerTokens.menuItemFontLineHeight}: ${bodyM.lineHeight};
                ${navigationDrawerTokens.menuItemContentLeftSize}: 2.25rem;
                ${navigationDrawerTokens.menuItemContentLeftMargin}: 0.5rem;
                ${navigationDrawerTokens.dividerMargin}: 0.625rem;
                ${navigationDrawerTokens.counterHeight}: 1rem;
                ${navigationDrawerTokens.counterPadding}: 0 0.125rem;
            `,
            l: css`
                ${navigationDrawerTokens.iconSize}: 1.5rem;
                ${navigationDrawerTokens.iconContainerSize}: 2.25rem;
                ${navigationDrawerTokens.menuItemFontSize}: ${bodyL.fontSize};
                ${navigationDrawerTokens.sidebarWidthClosed}: 3.5rem;
                ${navigationDrawerTokens.sectionPadding}: 1rem 0.75rem;
                ${navigationDrawerTokens.sectionBorderRadius}: 0.75rem;
                ${navigationDrawerTokens.sectionIconSize}: 1.5rem;
                ${navigationDrawerTokens.sectionFontSize}: ${bodyL.fontSize};
                ${navigationDrawerTokens.sectionFontFamily}: ${bodyL.fontFamily};
                ${navigationDrawerTokens.sectionFontStyle}: ${bodyL.fontStyle};
                ${navigationDrawerTokens.sectionFontWeight}: ${bodyL.fontWeight};
                ${navigationDrawerTokens.sectionLetterSpacing}: ${bodyL.letterSpacing};
                ${navigationDrawerTokens.sectionLineHeight}: ${bodyL.lineHeight};
                ${navigationDrawerTokens.sectionHeaderGap}: 0.75rem;
                ${navigationDrawerTokens.iconMargin}: 0;
                ${navigationDrawerTokens.menuItemPadding}: 1rem 1rem 1rem 0.625rem;
                ${navigationDrawerTokens.menuItemGap}: 0.5rem;
                ${navigationDrawerTokens.menuItemBorderRadius}: 0.875rem;
                ${navigationDrawerTokens.menuItemFontFamily}: ${bodyL.fontFamily};
                ${navigationDrawerTokens.menuItemFontStyle}: ${bodyL.fontStyle};
                ${navigationDrawerTokens.menuItemFontWeight}: ${bodyL.fontWeight};
                ${navigationDrawerTokens.menuItemFontLetterSpacing}: ${bodyL.letterSpacing};
                ${navigationDrawerTokens.menuItemFontLineHeight}: ${bodyL.lineHeight};
                ${navigationDrawerTokens.menuItemContentLeftSize}: 2.25rem;
                ${navigationDrawerTokens.menuItemContentLeftMargin}: 0.5rem;
                ${navigationDrawerTokens.dividerMargin}: 0.75rem;
                ${navigationDrawerTokens.counterHeight}: 1.25rem;
                ${navigationDrawerTokens.counterPadding}: 0 0.375rem;
            `,
        },
    },
};
