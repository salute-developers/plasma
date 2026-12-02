import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { EmbedIconButton } from 'src/examples/components/EmbedIconButton/EmbedIconButton';

describe('EmbedIconButton', () => {
    it('activates the named icon button from the keyboard and respects disabled', async () => {
        const onClick = vi.fn();
        const { rerender } = await render(<EmbedIconButton aria-label="Refresh" onClick={onClick} />);
        const button = page.getByRole('button', { name: 'Refresh' });

        await userEvent.tab();

        await expect.element(button).toHaveFocus();

        await userEvent.keyboard('{Enter}');

        await rerender(<EmbedIconButton aria-label="Refresh" disabled onClick={onClick} />);

        await expect.element(button).toBeDisabled();

        await button.click({ force: true });

        expect(onClick).toHaveBeenCalledTimes(1);
    });
});
