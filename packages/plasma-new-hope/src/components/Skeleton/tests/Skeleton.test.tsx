import React from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { RectSkeleton } from 'src/examples/components/Skeleton/Skeleton';

const getPlaceholder = () => page.getByRole('status', { name: 'Loading card' }).element() as HTMLElement;

describe('Skeleton', () => {
    describe('RectSkeleton', () => {
        it('keeps the shimmer highlight inside the placeholder bounds', async () => {
            await render(<RectSkeleton width={192} height={64} role="status" aria-label="Loading card" />);

            const placeholder = getPlaceholder();
            const before = getComputedStyle(placeholder, '::before');
            const { width, height } = placeholder.getBoundingClientRect();
            const startPosition = before.backgroundPosition;

            expect(Math.round(parseFloat(before.width))).toBe(Math.round(width));
            expect(Math.round(parseFloat(before.height))).toBe(Math.round(height));
            expect(parseFloat(before.width)).toBeLessThan(window.innerWidth);
            expect(before.transform).toBe('none');
            expect(before.animationName).not.toBe('none');

            await expect
                .poll(() => getComputedStyle(placeholder, '::before').backgroundPosition)
                .not.toBe(startPosition);
        });
    });
});
