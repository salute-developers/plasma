import React from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { Link } from 'src/examples/components/Link/Link';

describe('Link', () => {
    it('removes the destination when changed from enabled to disabled', async () => {
        const { rerender } = await render(<Link href="#details">Details</Link>);

        await expect.element(page.getByRole('link', { name: 'Details' })).toHaveAttribute('href', '#details');

        await rerender(
            <Link href="#details" disabled>
                Details
            </Link>,
        );

        await expect.element(page.getByText('Details')).not.toHaveAttribute('href');
    });
});
