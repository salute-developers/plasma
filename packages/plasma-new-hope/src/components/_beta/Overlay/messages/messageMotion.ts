export const MESSAGE_ENTER_MS = 160;
export const MESSAGE_EXIT_MS = 120;

export const animateMessage = (node: Element, frames: Keyframe[], options: KeyframeAnimationOptions) =>
    typeof node.animate === 'function' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? node.animate(frames, options)
        : undefined;
