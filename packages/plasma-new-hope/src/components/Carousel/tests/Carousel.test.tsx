import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { Carousel } from 'src/examples/components/Carousel/Carousel';

describe('Carousel', () => {
    it('reports the adjacent slide index in both directions', async () => {
        const onChangeIndex = vi.fn();
        await render(
            <Carousel onChangeIndex={onChangeIndex} paginationOptions={{ disabled: true }}>
                <div>First</div>
                <div>Second</div>
            </Carousel>,
        );

        // With two slides and looping disabled, only the available direction has a button.
        await page.getByRole('button').click();
        await page.getByRole('button').click();

        expect(onChangeIndex.mock.calls).toEqual([[1], [0]]);
    });

    it('proposes a controlled index and waits for the parent before moving the controls', async () => {
        const onChangeIndex = vi.fn();
        const carousel = (index: number) => (
            <Carousel index={index} onChangeIndex={onChangeIndex} paginationOptions={{ disabled: true }}>
                <div>First</div>
                <div>Second</div>
                <div>Third</div>
            </Carousel>
        );
        const screen = await render(carousel(0));

        await page.getByRole('button').click();

        expect(onChangeIndex).toHaveBeenCalledExactlyOnceWith(1);
        expect(page.getByRole('button').elements()).toHaveLength(1);

        await screen.rerender(carousel(1));

        await expect.poll(() => page.getByRole('button').elements()).toHaveLength(2);
        expect(onChangeIndex).toHaveBeenCalledTimes(1);
    });

    it('wraps from the initial last slide to the first slide when looping', async () => {
        const onChangeIndex = vi.fn();
        await render(
            <Carousel defaultIndex={2} loop onChangeIndex={onChangeIndex} paginationOptions={{ disabled: true }}>
                <div>First</div>
                <div>Second</div>
                <div>Third</div>
            </Carousel>,
        );

        await page.getByRole('button').last().click();

        expect(onChangeIndex).toHaveBeenCalledExactlyOnceWith(0);
    });
});
