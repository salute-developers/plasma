import React from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { Avatar } from 'src/examples/components/Avatar/Avatar';

describe('Avatar', () => {
    it('replaces generated initials with custom text when the identity changes', async () => {
        const { rerender } = await render(<Avatar name="Jane Smith" />);

        await expect.element(page.getByText('JS', { exact: true })).toBeVisible();

        await rerender(<Avatar name="Jane Smith" customText="ME" />);

        await expect.element(page.getByText('ME', { exact: true })).toBeVisible();
        await expect.element(page.getByText('JS', { exact: true })).not.toBeInTheDocument();
    });
});
