export const TOAST_ENTER_MS = 160;
export const TOAST_EXIT_MS = 120;

export const animateToast = (node: Element, frames: Keyframe[], options: KeyframeAnimationOptions) =>
    typeof node.animate === 'function' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? node.animate(frames, options)
        : undefined;
