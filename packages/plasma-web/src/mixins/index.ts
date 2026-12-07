import { plasmaCore } from '@salutejs/plasma-new-hope/styled-components';

export const {
    syntheticFocus,
    applyBlur,
    blurs,
    applyDisabled,
    applyEllipsis,
    applyHyphens,
    applyMaxLines,
    applyNoSelect,
    applyRoundness,
    radiuses,
    views,
    applyScrollSnap,
    shadows,
    applySpacing,
    spacing,
} = plasmaCore;

/**
 * @deprecated Передавайте `outlineColor` явно: цвета рамки по умолчанию нет в теме.
 */
export const { addFocus } = plasmaCore;

/**
 * @deprecated Задавайте фон и цвет текста токенами темы.
 */
export const { applyView } = plasmaCore;

/**
 * @deprecated Используйте `LineSkeleton`, `TextSkeleton` или `RectSkeleton`.
 */
export const { applySkeletonGradient } = plasmaCore;

export type FocusProps = plasmaCore.FocusProps;
export type OutlinedProps = plasmaCore.OutlinedProps;
export type BlurProps = plasmaCore.BlurProps;
export type DisabledProps = plasmaCore.DisabledProps;
export type MaxLinesProps = plasmaCore.MaxLinesProps;
export type RoundnessProps = plasmaCore.RoundnessProps;
export type Roundness = plasmaCore.Roundness;
export type SkeletonGradientProps = plasmaCore.SkeletonGradientProps;
export type ViewProps = plasmaCore.ViewProps;
export type View = plasmaCore.View;
export type ScrollSnapProps = plasmaCore.ScrollSnapProps;
export type SpacingProps = plasmaCore.SpacingProps;
export type BreakWordProps = plasmaCore.BreakWordProps;

export { addScrollbar } from '../components/Scrollbar/Scrollbar';

export { applyPaper } from './applyPaper';
