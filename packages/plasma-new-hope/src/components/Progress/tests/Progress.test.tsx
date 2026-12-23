import React from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { Progress } from 'src/examples/components/Progress/Progress';

describe('Progress', () => {
    it('clamps the displayed percentage at both ends of the scale', async () => {
        const { rerender } = await render(<Progress value={130} valuePlacement="right" />);

        await expect.element(page.getByText('100%')).toBeVisible();

        await rerender(<Progress value={-10} valuePlacement="right" />);

        await expect.element(page.getByText('0%', { exact: true })).toBeVisible();
    });
});
