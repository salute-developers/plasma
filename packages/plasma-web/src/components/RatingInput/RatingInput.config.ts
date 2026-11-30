import { css, ratingInputTokens as tokens } from '@salutejs/plasma-new-hope/styled-components';
import {
    bodyL,
    bodyLBold,
    bodyM,
    bodyMBold,
    bodyS,
    bodySBold,
    dsplL,
    dsplLBold,
    dsplM,
    dsplMBold,
    dsplS,
    dsplSBold,
    h1,
    h1Bold,
    h2,
    h2Bold,
    h3,
    h3Bold,
    h4,
    h4Bold,
    h5,
    h5Bold,
    surfaceAccent,
    textPrimary,
    textTertiary,
} from '@salutejs/plasma-themes/tokens/plasma_web';

export const config = {
    defaults: {
        view: 'default',
        size: 'l',
        iconSize: 'm',
    },
    variations: {
        view: {
            default: css`
                ${tokens.color}: ${textPrimary};
                ${tokens.iconColor}: ${textPrimary};
                ${tokens.outlineIconColor}: ${textTertiary};
                ${tokens.limitLabelColor}: ${textTertiary};
                ${tokens.focusColor}: ${surfaceAccent};
            `,
            accent: css`
                ${tokens.color}: ${textPrimary};
                ${tokens.iconColor}: var(--data-yellow, #f3a912);
                ${tokens.outlineIconColor}: var(--data-yellow-transparent, #f3a9128f);
                ${tokens.limitLabelColor}: ${textTertiary};
                ${tokens.focusColor}: ${surfaceAccent};
            `,
        },
        size: {
            l: css`
                ${tokens.fontFamily}: ${bodyL.fontFamily};
                ${tokens.fontSize}: ${bodyL.fontSize};
                ${tokens.fontStyle}: ${bodyL.fontStyle};
                ${tokens.fontWeight}: ${bodyLBold.fontWeight};
                ${tokens.letterSpacing}: ${bodyL.letterSpacing};
                ${tokens.lineHeight}: ${bodyL.lineHeight};

                ${tokens.limitLabelFontFamily}: ${bodyS.fontFamily};
                ${tokens.limitLabelFontSize}: ${bodyS.fontSize};
                ${tokens.limitLabelFontStyle}: ${bodyS.fontStyle};
                ${tokens.limitLabelFontWeight}: ${bodySBold.fontWeight};
                ${tokens.limitLabelLetterSpacing}: ${bodyS.letterSpacing};
                ${tokens.limitLabelLineHeight}: ${bodyS.lineHeight};

                ${tokens.iconsGap}: 0.125rem;
                ${tokens.sideLabelsGap}: 0.5rem;
            `,
            m: css`
                ${tokens.fontFamily}: ${bodyM.fontFamily};
                ${tokens.fontSize}: ${bodyM.fontSize};
                ${tokens.fontStyle}: ${bodyM.fontStyle};
                ${tokens.fontWeight}: ${bodyMBold.fontWeight};
                ${tokens.letterSpacing}: ${bodyM.letterSpacing};
                ${tokens.lineHeight}: ${bodyM.lineHeight};

                ${tokens.limitLabelFontFamily}: ${bodyS.fontFamily};
                ${tokens.limitLabelFontSize}: ${bodyS.fontSize};
                ${tokens.limitLabelFontStyle}: ${bodyS.fontStyle};
                ${tokens.limitLabelFontWeight}: ${bodySBold.fontWeight};
                ${tokens.limitLabelLetterSpacing}: ${bodyS.letterSpacing};
                ${tokens.limitLabelLineHeight}: ${bodyS.lineHeight};

                ${tokens.iconsGap}: 0.125rem;
                ${tokens.sideLabelsGap}: 0.5rem;
            `,
            s: css`
                ${tokens.fontFamily}: ${bodyS.fontFamily};
                ${tokens.fontSize}: ${bodyS.fontSize};
                ${tokens.fontStyle}: ${bodyS.fontStyle};
                ${tokens.fontWeight}: ${bodySBold.fontWeight};
                ${tokens.letterSpacing}: ${bodyS.letterSpacing};
                ${tokens.lineHeight}: ${bodyS.lineHeight};

                ${tokens.limitLabelFontFamily}: ${bodyS.fontFamily};
                ${tokens.limitLabelFontSize}: ${bodyS.fontSize};
                ${tokens.limitLabelFontStyle}: ${bodyS.fontStyle};
                ${tokens.limitLabelFontWeight}: ${bodySBold.fontWeight};
                ${tokens.limitLabelLetterSpacing}: ${bodyS.letterSpacing};
                ${tokens.limitLabelLineHeight}: ${bodyS.lineHeight};

                ${tokens.iconsGap}: 0.125rem;
                ${tokens.sideLabelsGap}: 0.5rem;
            `,
            h1: css`
                ${tokens.fontFamily}: ${h1.fontFamily};
                ${tokens.fontSize}: ${h1.fontSize};
                ${tokens.fontStyle}: ${h1.fontStyle};
                ${tokens.fontWeight}: ${h1Bold.fontWeight};
                ${tokens.letterSpacing}: ${h1.letterSpacing};
                ${tokens.lineHeight}: ${h1.lineHeight};

                ${tokens.limitLabelFontFamily}: ${bodyS.fontFamily};
                ${tokens.limitLabelFontSize}: ${bodyS.fontSize};
                ${tokens.limitLabelFontStyle}: ${bodyS.fontStyle};
                ${tokens.limitLabelFontWeight}: ${bodySBold.fontWeight};
                ${tokens.limitLabelLetterSpacing}: ${bodyS.letterSpacing};
                ${tokens.limitLabelLineHeight}: ${bodyS.lineHeight};

                ${tokens.iconsGap}: 0.125rem;
                ${tokens.sideLabelsGap}: 0.5rem;
            `,
            h2: css`
                ${tokens.fontFamily}: ${h2.fontFamily};
                ${tokens.fontSize}: ${h2.fontSize};
                ${tokens.fontStyle}: ${h2.fontStyle};
                ${tokens.fontWeight}: ${h2Bold.fontWeight};
                ${tokens.letterSpacing}: ${h2.letterSpacing};
                ${tokens.lineHeight}: ${h2.lineHeight};

                ${tokens.limitLabelFontFamily}: ${bodyS.fontFamily};
                ${tokens.limitLabelFontSize}: ${bodyS.fontSize};
                ${tokens.limitLabelFontStyle}: ${bodyS.fontStyle};
                ${tokens.limitLabelFontWeight}: ${bodySBold.fontWeight};
                ${tokens.limitLabelLetterSpacing}: ${bodyS.letterSpacing};
                ${tokens.limitLabelLineHeight}: ${bodyS.lineHeight};

                ${tokens.iconsGap}: 0.125rem;
                ${tokens.sideLabelsGap}: 0.5rem;
            `,
            h3: css`
                ${tokens.fontFamily}: ${h3.fontFamily};
                ${tokens.fontSize}: ${h3.fontSize};
                ${tokens.fontStyle}: ${h3.fontStyle};
                ${tokens.fontWeight}: ${h3Bold.fontWeight};
                ${tokens.letterSpacing}: ${h3.letterSpacing};
                ${tokens.lineHeight}: ${h3.lineHeight};

                ${tokens.limitLabelFontFamily}: ${bodyS.fontFamily};
                ${tokens.limitLabelFontSize}: ${bodyS.fontSize};
                ${tokens.limitLabelFontStyle}: ${bodyS.fontStyle};
                ${tokens.limitLabelFontWeight}: ${bodySBold.fontWeight};
                ${tokens.limitLabelLetterSpacing}: ${bodyS.letterSpacing};
                ${tokens.limitLabelLineHeight}: ${bodyS.lineHeight};

                ${tokens.iconsGap}: 0.125rem;
                ${tokens.sideLabelsGap}: 0.5rem;
            `,
            h4: css`
                ${tokens.fontFamily}: ${h4.fontFamily};
                ${tokens.fontSize}: ${h4.fontSize};
                ${tokens.fontStyle}: ${h4.fontStyle};
                ${tokens.fontWeight}: ${h4Bold.fontWeight};
                ${tokens.letterSpacing}: ${h4.letterSpacing};
                ${tokens.lineHeight}: ${h4.lineHeight};

                ${tokens.limitLabelFontFamily}: ${bodyS.fontFamily};
                ${tokens.limitLabelFontSize}: ${bodyS.fontSize};
                ${tokens.limitLabelFontStyle}: ${bodyS.fontStyle};
                ${tokens.limitLabelFontWeight}: ${bodySBold.fontWeight};
                ${tokens.limitLabelLetterSpacing}: ${bodyS.letterSpacing};
                ${tokens.limitLabelLineHeight}: ${bodyS.lineHeight};

                ${tokens.iconsGap}: 0.125rem;
                ${tokens.sideLabelsGap}: 0.5rem;
            `,
            h5: css`
                ${tokens.fontFamily}: ${h5.fontFamily};
                ${tokens.fontSize}: ${h5.fontSize};
                ${tokens.fontStyle}: ${h5.fontStyle};
                ${tokens.fontWeight}: ${h5Bold.fontWeight};
                ${tokens.letterSpacing}: ${h5.letterSpacing};
                ${tokens.lineHeight}: ${h5.lineHeight};

                ${tokens.limitLabelFontFamily}: ${bodyS.fontFamily};
                ${tokens.limitLabelFontSize}: ${bodyS.fontSize};
                ${tokens.limitLabelFontStyle}: ${bodyS.fontStyle};
                ${tokens.limitLabelFontWeight}: ${bodySBold.fontWeight};
                ${tokens.limitLabelLetterSpacing}: ${bodyS.letterSpacing};
                ${tokens.limitLabelLineHeight}: ${bodyS.lineHeight};

                ${tokens.iconsGap}: 0.125rem;
                ${tokens.sideLabelsGap}: 0.5rem;
            `,
            dsplL: css`
                ${tokens.fontFamily}: ${dsplL.fontFamily};
                ${tokens.fontSize}: ${dsplL.fontSize};
                ${tokens.fontStyle}: ${dsplL.fontStyle};
                ${tokens.fontWeight}: ${dsplLBold.fontWeight};
                ${tokens.letterSpacing}: ${dsplL.letterSpacing};
                ${tokens.lineHeight}: ${dsplL.lineHeight};

                ${tokens.limitLabelFontFamily}: ${bodyS.fontFamily};
                ${tokens.limitLabelFontSize}: ${bodyS.fontSize};
                ${tokens.limitLabelFontStyle}: ${bodyS.fontStyle};
                ${tokens.limitLabelFontWeight}: ${bodySBold.fontWeight};
                ${tokens.limitLabelLetterSpacing}: ${bodyS.letterSpacing};
                ${tokens.limitLabelLineHeight}: ${bodyS.lineHeight};

                ${tokens.iconsGap}: 0.125rem;
                ${tokens.sideLabelsGap}: 0.5rem;
            `,
            dsplM: css`
                ${tokens.fontFamily}: ${dsplM.fontFamily};
                ${tokens.fontSize}: ${dsplM.fontSize};
                ${tokens.fontStyle}: ${dsplM.fontStyle};
                ${tokens.fontWeight}: ${dsplMBold.fontWeight};
                ${tokens.letterSpacing}: ${dsplM.letterSpacing};
                ${tokens.lineHeight}: ${dsplM.lineHeight};

                ${tokens.limitLabelFontFamily}: ${bodyS.fontFamily};
                ${tokens.limitLabelFontSize}: ${bodyS.fontSize};
                ${tokens.limitLabelFontStyle}: ${bodyS.fontStyle};
                ${tokens.limitLabelFontWeight}: ${bodySBold.fontWeight};
                ${tokens.limitLabelLetterSpacing}: ${bodyS.letterSpacing};
                ${tokens.limitLabelLineHeight}: ${bodyS.lineHeight};

                ${tokens.iconsGap}: 0.125rem;
                ${tokens.sideLabelsGap}: 0.5rem;
            `,
            dsplS: css`
                ${tokens.fontFamily}: ${dsplS.fontFamily};
                ${tokens.fontSize}: ${dsplS.fontSize};
                ${tokens.fontStyle}: ${dsplS.fontStyle};
                ${tokens.fontWeight}: ${dsplSBold.fontWeight};
                ${tokens.letterSpacing}: ${dsplS.letterSpacing};
                ${tokens.lineHeight}: ${dsplS.lineHeight};

                ${tokens.limitLabelFontFamily}: ${bodyS.fontFamily};
                ${tokens.limitLabelFontSize}: ${bodyS.fontSize};
                ${tokens.limitLabelFontStyle}: ${bodyS.fontStyle};
                ${tokens.limitLabelFontWeight}: ${bodySBold.fontWeight};
                ${tokens.limitLabelLetterSpacing}: ${bodyS.letterSpacing};
                ${tokens.limitLabelLineHeight}: ${bodyS.lineHeight};

                ${tokens.iconsGap}: 0.125rem;
                ${tokens.sideLabelsGap}: 0.5rem;
            `,
        },
        iconSize: {
            l: css`
                ${tokens.iconSize}: 3rem;
                ${tokens.focusBorderRadius}: 0.75rem;
                ${tokens.valueGap}: 1rem;
                ${tokens.valueGapWithLimitLabels}: 0.75rem;
                ${tokens.limitLabelsGap}: 0.25rem;
            `,
            m: css`
                ${tokens.iconSize}: 2.25rem;
                ${tokens.focusBorderRadius}: 0.5rem;
                ${tokens.valueGap}: 0.75rem;
                ${tokens.valueGapWithLimitLabels}: 0.625rem;
                ${tokens.limitLabelsGap}: 0.25rem;
            `,
            s: css`
                ${tokens.iconSize}: 1.5rem;
                ${tokens.focusBorderRadius}: 0.375rem;
                ${tokens.valueGap}: 0.5rem;
                ${tokens.valueGapWithLimitLabels}: 0.5rem;
                ${tokens.limitLabelsGap}: 0.125rem;
            `,
        },
    },
    intersections: [
        {
            size: 'h1',
            iconSize: 's',
            style: css`
                ${tokens.valueGap}: 1.25rem;
                ${tokens.valueGapWithLimitLabels}: 1.25rem;
            `,
        },
        {
            size: 'h1',
            iconSize: 'm',
            style: css`
                ${tokens.valueGap}: 1.375rem;
                ${tokens.valueGapWithLimitLabels}: 1.375rem;
            `,
        },
        {
            size: 'h1',
            iconSize: 'l',
            style: css`
                ${tokens.valueGap}: 1.5rem;
                ${tokens.valueGapWithLimitLabels}: 1.5rem;
            `,
        },
        {
            size: 'h2',
            iconSize: 's',
            style: css`
                ${tokens.valueGap}: 1rem;
                ${tokens.valueGapWithLimitLabels}: 1rem;
            `,
        },
        {
            size: 'h2',
            iconSize: 'm',
            style: css`
                ${tokens.valueGap}: 1.125rem;
                ${tokens.valueGapWithLimitLabels}: 1.125rem;
            `,
        },
        {
            size: 'h2',
            iconSize: 'l',
            style: css`
                ${tokens.valueGap}: 1.25rem;
                ${tokens.valueGapWithLimitLabels}: 1.25rem;
            `,
        },
        {
            size: 'h3',
            iconSize: 's',
            style: css`
                ${tokens.valueGap}: 0.75rem;
                ${tokens.valueGapWithLimitLabels}: 0.75rem;
            `,
        },
        {
            size: 'h3',
            iconSize: 'm',
            style: css`
                ${tokens.valueGap}: 0.875rem;
                ${tokens.valueGapWithLimitLabels}: 0.875rem;
            `,
        },
        {
            size: 'h3',
            iconSize: 'l',
            style: css`
                ${tokens.valueGap}: 1rem;
                ${tokens.valueGapWithLimitLabels}: 1rem;
            `,
        },
        {
            size: 'h4',
            iconSize: 'm',
            style: css`
                ${tokens.valueGap}: 0.625rem;
                ${tokens.valueGapWithLimitLabels}: 0.625rem;
            `,
        },
        {
            size: 'h4',
            iconSize: 'l',
            style: css`
                ${tokens.valueGap}: 0.75rem;
                ${tokens.valueGapWithLimitLabels}: 0.75rem;
            `,
        },
        {
            size: 'h5',
            iconSize: 'm',
            style: css`
                ${tokens.valueGap}: 0.625rem;
                ${tokens.valueGapWithLimitLabels}: 0.625rem;
            `,
        },
        {
            size: 'h5',
            iconSize: 'l',
            style: css`
                ${tokens.valueGap}: 0.75rem;
                ${tokens.valueGapWithLimitLabels}: 0.75rem;
            `,
        },
        {
            size: 'dsplL',
            iconSize: 's',
            style: css`
                ${tokens.valueGap}: 1.25rem;
                ${tokens.valueGapWithLimitLabels}: 1.25rem;
            `,
        },
        {
            size: 'dsplL',
            iconSize: 'm',
            style: css`
                ${tokens.valueGap}: 1.375rem;
                ${tokens.valueGapWithLimitLabels}: 1.375rem;
            `,
        },
        {
            size: 'dsplL',
            iconSize: 'l',
            style: css`
                ${tokens.valueGap}: 1.5rem;
                ${tokens.valueGapWithLimitLabels}: 1.5rem;
            `,
        },
        {
            size: 'dsplM',
            iconSize: 's',
            style: css`
                ${tokens.valueGap}: 1.25rem;
                ${tokens.valueGapWithLimitLabels}: 1.25rem;
            `,
        },
        {
            size: 'dsplM',
            iconSize: 'm',
            style: css`
                ${tokens.valueGap}: 1.375rem;
                ${tokens.valueGapWithLimitLabels}: 1.375rem;
            `,
        },
        {
            size: 'dsplM',
            iconSize: 'l',
            style: css`
                ${tokens.valueGap}: 1.5rem;
                ${tokens.valueGapWithLimitLabels}: 1.5rem;
            `,
        },
        {
            size: 'dsplS',
            iconSize: 's',
            style: css`
                ${tokens.valueGap}: 1.25rem;
                ${tokens.valueGapWithLimitLabels}: 1.25rem;
            `,
        },
        {
            size: 'dsplS',
            iconSize: 'm',
            style: css`
                ${tokens.valueGap}: 1.375rem;
                ${tokens.valueGapWithLimitLabels}: 1.375rem;
            `,
        },
        {
            size: 'dsplS',
            iconSize: 'l',
            style: css`
                ${tokens.valueGap}: 1.5rem;
                ${tokens.valueGapWithLimitLabels}: 1.5rem;
            `,
        },
    ],
};
