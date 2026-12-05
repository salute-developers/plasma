import React from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { CodeArea } from 'src/examples/components/CodeArea/CodeArea';

describe('CodeArea', () => {
    it('adds line numbers without changing the displayed code', async () => {
        const code = 'first line\nsecond line';
        const { rerender } = await render(<CodeArea>{code}</CodeArea>);

        await expect.element(page.getByText('first line', { exact: true })).toBeVisible();
        await expect.element(page.getByText('1', { exact: true })).not.toBeInTheDocument();

        await rerender(<CodeArea showLineNumbers>{code}</CodeArea>);

        await expect.element(page.getByText('1', { exact: true })).toBeVisible();
        await expect.element(page.getByText('2', { exact: true })).toBeVisible();
        await expect.element(page.getByText('second line', { exact: true })).toBeVisible();
    });
});
