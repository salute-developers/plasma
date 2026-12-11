import { css, skeletonTokens } from '@salutejs/plasma-new-hope/styled-components';
import {
    bodyL,
    bodyM,
    bodyS,
    bodyXS,
    bodyXXS,
    dsplL,
    dsplM,
    dsplS,
    h1,
    h2,
    h3,
    h4,
    h5,
    h6,
    surfaceSkeletonDeepGradient,
    surfaceSkeletonGradient,
    surfaceTransparentSecondary,
    surfaceTransparentTertiary,
    textL,
    textM,
    textS,
    textXS,
} from '@sddsjs/plasma_web';

export const config = {
    defaults: {
        size: 'bodyM',
        view: 'default',
    },
    variations: {
        view: {
            default: css`
                ${skeletonTokens.gradientColor}: ${surfaceSkeletonGradient};
                ${skeletonTokens.fadeInColor}: ${surfaceTransparentSecondary};
                ${skeletonTokens.fadeOutColor}: ${surfaceTransparentTertiary};
            `,
            lighter: css`
                ${skeletonTokens.gradientColor}: ${surfaceSkeletonDeepGradient};
                ${skeletonTokens.fadeInColor}: ${surfaceTransparentSecondary};
                ${skeletonTokens.fadeOutColor}: ${surfaceTransparentTertiary};
            `,
        },
        size: {
            /**
             * @deprecated Размеры `body1` – `underline` ниже будут удалены: новая тема не объявляет их переменные.
             * Замены — в документации Skeleton, раздел «Устаревшие размеры».
             */
            body1: css`
                ${skeletonTokens.lineHeight}: var(--plasma-typo-body1-line-height);
                ${skeletonTokens.visibleLineHeight}: var(--plasma-typo-body1-font-size);
            `,
            body2: css`
                ${skeletonTokens.lineHeight}: var(--plasma-typo-body2-line-height);
                ${skeletonTokens.visibleLineHeight}: var(--plasma-typo-body2-font-size);
            `,
            body3: css`
                ${skeletonTokens.lineHeight}: var(--plasma-typo-body3-line-height);
                ${skeletonTokens.visibleLineHeight}: var(--plasma-typo-body3-font-size);
            `,
            button1: css`
                ${skeletonTokens.lineHeight}: var(--plasma-typo-button1-line-height);
                ${skeletonTokens.visibleLineHeight}: var(--plasma-typo-button1-font-size);
            `,
            button2: css`
                ${skeletonTokens.lineHeight}: var(--plasma-typo-button2-line-height);
                ${skeletonTokens.visibleLineHeight}: var(--plasma-typo-button2-font-size);
            `,
            caption: css`
                ${skeletonTokens.lineHeight}: var(--plasma-typo-caption-line-height);
                ${skeletonTokens.visibleLineHeight}: var(--plasma-typo-caption-font-size);
            `,
            display1: css`
                ${skeletonTokens.lineHeight}: var(--plasma-typo-display1-line-height);
                ${skeletonTokens.visibleLineHeight}: var(--plasma-typo-display1-font-size);
            `,
            display2: css`
                ${skeletonTokens.lineHeight}: var(--plasma-typo-display2-line-height);
                ${skeletonTokens.visibleLineHeight}: var(--plasma-typo-display2-font-size);
            `,
            display3: css`
                ${skeletonTokens.lineHeight}: var(--plasma-typo-display3-line-height);
                ${skeletonTokens.visibleLineHeight}: var(--plasma-typo-display3-font-size);
            `,
            footnote1: css`
                ${skeletonTokens.lineHeight}: var(--plasma-typo-footnote1-line-height);
                ${skeletonTokens.visibleLineHeight}: var(--plasma-typo-footnote1-font-size);
            `,
            footnote2: css`
                ${skeletonTokens.lineHeight}: var(--plasma-typo-footnote2-line-height);
                ${skeletonTokens.visibleLineHeight}: var(--plasma-typo-footnote2-font-size);
            `,
            headline1: css`
                ${skeletonTokens.lineHeight}: var(--plasma-typo-headline1-line-height);
                ${skeletonTokens.visibleLineHeight}: var(--plasma-typo-headline1-font-size);
            `,
            headline2: css`
                ${skeletonTokens.lineHeight}: var(--plasma-typo-headline2-line-height);
                ${skeletonTokens.visibleLineHeight}: var(--plasma-typo-headline2-font-size);
            `,
            headline3: css`
                ${skeletonTokens.lineHeight}: var(--plasma-typo-headline3-line-height);
                ${skeletonTokens.visibleLineHeight}: var(--plasma-typo-headline3-font-size);
            `,
            headline4: css`
                ${skeletonTokens.lineHeight}: var(--plasma-typo-headline4-line-height);
                ${skeletonTokens.visibleLineHeight}: var(--plasma-typo-headline4-font-size);
            `,
            paragraph1: css`
                ${skeletonTokens.lineHeight}: var(--plasma-typo-paragraph1-line-height);
                ${skeletonTokens.visibleLineHeight}: var(--plasma-typo-paragraph1-font-size);
            `,
            paragraph2: css`
                ${skeletonTokens.lineHeight}: var(--plasma-typo-paragraph2-line-height);
                ${skeletonTokens.visibleLineHeight}: var(--plasma-typo-paragraph2-font-size);
            `,
            underline: css`
                ${skeletonTokens.lineHeight}: var(--plasma-typo-underline-line-height);
                ${skeletonTokens.visibleLineHeight}: var(--plasma-typo-underline-font-size);
            `,
            // Актуальные размеры
            bodyL: css`
                ${skeletonTokens.lineHeight}: ${bodyL.lineHeight};
                ${skeletonTokens.visibleLineHeight}: ${bodyL.fontSize};
            `,
            bodyM: css`
                ${skeletonTokens.lineHeight}: ${bodyM.lineHeight};
                ${skeletonTokens.visibleLineHeight}: ${bodyM.fontSize};
            `,
            bodyS: css`
                ${skeletonTokens.lineHeight}: ${bodyS.lineHeight};
                ${skeletonTokens.visibleLineHeight}: ${bodyS.fontSize};
            `,
            bodyXS: css`
                ${skeletonTokens.lineHeight}: ${bodyXS.lineHeight};
                ${skeletonTokens.visibleLineHeight}: ${bodyXS.fontSize};
            `,
            bodyXXS: css`
                ${skeletonTokens.lineHeight}: ${bodyXXS.lineHeight};
                ${skeletonTokens.visibleLineHeight}: ${bodyXXS.fontSize};
            `,
            dsplL: css`
                ${skeletonTokens.lineHeight}: ${dsplL.lineHeight};
                ${skeletonTokens.visibleLineHeight}: ${dsplL.fontSize};
            `,
            dsplM: css`
                ${skeletonTokens.lineHeight}: ${dsplM.lineHeight};
                ${skeletonTokens.visibleLineHeight}: ${dsplM.fontSize};
            `,
            dsplS: css`
                ${skeletonTokens.lineHeight}: ${dsplS.lineHeight};
                ${skeletonTokens.visibleLineHeight}: ${dsplS.fontSize};
            `,
            h1: css`
                ${skeletonTokens.lineHeight}: ${h1.lineHeight};
                ${skeletonTokens.visibleLineHeight}: ${h1.fontSize};
            `,
            h2: css`
                ${skeletonTokens.lineHeight}: ${h2.lineHeight};
                ${skeletonTokens.visibleLineHeight}: ${h2.fontSize};
            `,
            h3: css`
                ${skeletonTokens.lineHeight}: ${h3.lineHeight};
                ${skeletonTokens.visibleLineHeight}: ${h3.fontSize};
            `,
            h4: css`
                ${skeletonTokens.lineHeight}: ${h4.lineHeight};
                ${skeletonTokens.visibleLineHeight}: ${h4.fontSize};
            `,
            h5: css`
                ${skeletonTokens.lineHeight}: ${h5.lineHeight};
                ${skeletonTokens.visibleLineHeight}: ${h5.fontSize};
            `,
            h6: css`
                ${skeletonTokens.lineHeight}: ${h6.lineHeight};
                ${skeletonTokens.visibleLineHeight}: ${h6.fontSize};
            `,
            textL: css`
                ${skeletonTokens.lineHeight}: ${textL.lineHeight};
                ${skeletonTokens.visibleLineHeight}: ${textL.fontSize};
            `,
            textM: css`
                ${skeletonTokens.lineHeight}: ${textM.lineHeight};
                ${skeletonTokens.visibleLineHeight}: ${textM.fontSize};
            `,
            textS: css`
                ${skeletonTokens.lineHeight}: ${textS.lineHeight};
                ${skeletonTokens.visibleLineHeight}: ${textS.fontSize};
            `,
            textXS: css`
                ${skeletonTokens.lineHeight}: ${textXS.lineHeight};
                ${skeletonTokens.visibleLineHeight}: ${textXS.fontSize};
            `,
        },
    },
};
