import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { Header } from 'src/examples/components/_ai/Header/Header';

describe('Header', () => {
    it('preserves keyboard access to the actions on either side of the title', async () => {
        const onBack = vi.fn();
        const onMore = vi.fn();
        await render(
            <Header
                title="Conversation"
                actionBefore={
                    <button type="button" onClick={onBack}>
                        Back
                    </button>
                }
                actionAfter={
                    <button type="button" onClick={onMore}>
                        More
                    </button>
                }
            />,
        );

        await userEvent.tab();

        await expect.element(page.getByRole('button', { name: 'Back' })).toHaveFocus();

        await userEvent.keyboard('{Enter}');
        await userEvent.tab();

        await expect.element(page.getByRole('button', { name: 'More' })).toHaveFocus();

        await userEvent.keyboard('{Enter}');

        expect(onBack).toHaveBeenCalledTimes(1);
        expect(onMore).toHaveBeenCalledTimes(1);
    });
});
