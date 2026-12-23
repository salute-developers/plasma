import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';

import { Overlay } from '../Overlay';

describe('Overlay', () => {
    it('reports clicks only when the overlay is clickable', async () => {
        const onOverlayClick = vi.fn();
        const overlay = (isClickable: boolean) => (
            <Overlay
                data-testid="overlay"
                zIndex="1"
                backgroundColorProperty="transparent"
                isClickable={isClickable}
                onOverlayClick={onOverlayClick}
            />
        );
        const { rerender } = await render(overlay(true));

        await page.getByTestId('overlay').click();

        await rerender(overlay(false));

        await page.getByTestId('overlay').click({ force: true });

        expect(onOverlayClick).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ type: 'click' }));
    });
});
