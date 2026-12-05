import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { EmptyState } from 'src/examples/components/EmptyState/EmptyState';

describe('EmptyState', () => {
    it('invokes the action only when the user clicks the action button', async () => {
        const buttonAction = vi.fn();
        await render(<EmptyState description="No messages" buttonText="Compose" buttonAction={buttonAction} />);

        await page.getByText('No messages').click();

        expect(buttonAction).not.toHaveBeenCalled();

        await page.getByRole('button', { name: 'Compose' }).click();

        expect(buttonAction).toHaveBeenCalledTimes(1);
    });
});
