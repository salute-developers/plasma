import React from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { Price } from 'src/examples/components/Price/Price';

describe('Price', () => {
    it('updates currency formatting for the requested locale', async () => {
        const { rerender } = await render(
            <Price locale="en-US" currency="usd" minimumFractionDigits={2}>
                {1234.5}
            </Price>,
        );

        await expect.element(page.getByText('$1,234.50', { exact: true })).toBeVisible();

        await rerender(
            <Price locale="de-DE" currency="eur" minimumFractionDigits={2}>
                {1234.5}
            </Price>,
        );

        await expect.element(page.getByText('1.234,50 €', { exact: true })).toBeVisible();
    });
});
