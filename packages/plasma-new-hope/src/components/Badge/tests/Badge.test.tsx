import React from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { Badge } from 'src/examples/components/Badge/Badge';

describe('Badge', () => {
    it('prefers an explicit label and falls back to its children', async () => {
        const { rerender } = await render(<Badge text="Assigned">Pending</Badge>);

        await expect.element(page.getByText('Assigned')).toBeVisible();
        await expect.element(page.getByText('Pending')).not.toBeInTheDocument();

        await rerender(<Badge>Pending</Badge>);

        await expect.element(page.getByText('Pending')).toBeVisible();
    });
});
