import React from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { Markdown } from 'src/examples/components/_ai/Markdown/Markdown';

describe('Markdown', () => {
    it('renders headings and link destinations and removes obsolete markup on update', async () => {
        const { rerender } = await render(<Markdown content={'## Notes\n\n[Read more](#details)'} />);

        await expect.element(page.getByRole('heading', { level: 2, name: 'Notes' })).toBeVisible();
        await expect.element(page.getByRole('link', { name: 'Read more' })).toHaveAttribute('href', '#details');

        await rerender(<Markdown content="Plain text" />);

        await expect.element(page.getByRole('heading')).not.toBeInTheDocument();
        await expect.element(page.getByText('Plain text')).toBeVisible();
    });
});
