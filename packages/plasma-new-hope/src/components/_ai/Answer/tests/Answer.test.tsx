import React from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { Answer } from 'src/examples/components/_ai/Answer/Answer';

describe('Answer', () => {
    it('replaces the loading state with the answer or an error', async () => {
        const { rerender } = await render(<Answer isLoading loaderTitle="Thinking" content="Result" />);

        await expect.element(page.getByText('Thinking')).toBeVisible();
        await expect.element(page.getByText('Result')).not.toBeInTheDocument();

        await rerender(<Answer content="Result" />);

        await expect.element(page.getByText('Result')).toBeVisible();

        await rerender(<Answer content="Result" isError errorTitle="Unavailable" />);

        await expect.element(page.getByText('Unavailable')).toBeVisible();
        await expect.element(page.getByText('Result')).not.toBeInTheDocument();
    });
});
