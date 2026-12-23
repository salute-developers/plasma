import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { Breadcrumbs } from 'src/examples/components/Breadcrumbs/Breadcrumbs';

describe('Breadcrumbs', () => {
    it('invokes the ancestor action and preserves link destinations', async () => {
        const onClick = vi.fn();
        await render(
            <Breadcrumbs
                items={[{ title: 'Home', href: '#home' }, { title: 'Projects', onClick }, { title: 'Draft' }]}
            />,
        );

        await expect.element(page.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '#home');

        await page.getByText('Projects').click();

        expect(onClick).toHaveBeenCalledTimes(1);
    });
});
