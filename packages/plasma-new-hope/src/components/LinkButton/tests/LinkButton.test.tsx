import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { LinkButton } from 'src/examples/components/LinkButton/LinkButton';

describe('LinkButton', () => {
    it('blocks the link action during loading', async () => {
        const onClick = vi.fn((event: React.MouseEvent) => event.preventDefault());
        const { rerender } = await render(<LinkButton href="#account" text="Account" onClick={onClick} />);

        await page.getByRole('link', { name: 'Account' }).click();

        await rerender(<LinkButton href="#account" text="Account" isLoading onClick={onClick} />);

        await userEvent.keyboard('{Enter}');

        expect(onClick).toHaveBeenCalledTimes(1);
    });
});
