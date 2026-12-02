import React from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { Cell } from 'src/examples/components/Cell/Cell';

describe('Cell', () => {
    it('uses the title in preference to the legacy description and otherwise renders children', async () => {
        const { rerender } = await render(<Cell title="Current" description="Legacy" />);

        await expect.element(page.getByText('Current')).toBeVisible();
        await expect.element(page.getByText('Legacy')).not.toBeInTheDocument();

        await rerender(<Cell description="Legacy" />);

        await expect.element(page.getByText('Legacy')).toBeVisible();

        await rerender(<Cell>Fallback</Cell>);

        await expect.element(page.getByText('Fallback')).toBeVisible();
    });
});
