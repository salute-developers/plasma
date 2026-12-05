import React from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { Rating } from 'src/examples/components/Rating/Rating';

describe('Rating', () => {
    it('rounds the displayed score using the supplied decimal separator', async () => {
        const { rerender } = await render(<Rating value={3.86} precision={1} decimalSeparator="," />);

        await expect.element(page.getByText('3,9', { exact: true })).toBeVisible();

        await rerender(<Rating value={4.25} precision={2} decimalSeparator="." />);

        await expect.element(page.getByText('4.25', { exact: true })).toBeVisible();
    });
});
