// счётчик блокировок для Standalone-режима
let holders = 0;
let restore: (() => void) | null = null;

const lockBody = () => {
    const { style } = document.body;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    const prevOverflow = style.overflow;
    const prevPaddingRight = style.paddingRight;

    style.overflow = 'hidden';

    // Компенсация ширины скроллбара, чтобы фон не сдвигался
    if (scrollbarWidth > 0) {
        const currentPadding = parseFloat(window.getComputedStyle(document.body).paddingRight) || 0;
        style.paddingRight = `${currentPadding + scrollbarWidth}px`;
    }

    return () => {
        style.overflow = prevOverflow;
        style.paddingRight = prevPaddingRight;
    };
};

/** Блокирует прокрутку страницы. Блокировка снимается после последнего `releasePageScrollLock`. */
export const acquirePageScrollLock = () => {
    if (typeof document === 'undefined') {
        return;
    }

    holders += 1;

    if (holders === 1) {
        restore = lockBody();
    }
};

export const releasePageScrollLock = () => {
    if (holders === 0) {
        return;
    }

    holders -= 1;

    if (holders === 0) {
        restore?.();
        restore = null;
    }
};
