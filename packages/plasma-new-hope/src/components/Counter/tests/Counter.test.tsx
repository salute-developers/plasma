import React from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { Counter } from 'src/examples/components/Counter/Counter';

describe('Counter', () => {
    it('caps the displayed count and clamps negative counts to zero', async () => {
        const { rerender } = await render(<Counter count={100} maxCount={99} />);

        await expect.element(page.getByText('99+', { exact: true })).toBeVisible();

        await rerender(<Counter count={99} maxCount={99} />);

        await expect.element(page.getByText('99', { exact: true })).toBeVisible();

        await rerender(<Counter count={-1} maxCount={99} />);

        await expect.element(page.getByText('0', { exact: true })).toBeVisible();
    });
});
