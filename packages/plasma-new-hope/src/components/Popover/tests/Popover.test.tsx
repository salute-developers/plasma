import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { Popover } from 'src/examples/components/Popover/Popover';

describe('Popover', () => {
    it('opens on target click and dismisses on Escape', async () => {
        const onToggle = vi.fn();
        await render(
            <Popover target={<button type="button">Options</button>} trigger="click" onToggle={onToggle} closeOnEsc>
                Preferences
            </Popover>,
        );

        await page.getByRole('button', { name: 'Options' }).click();

        await expect.element(page.getByText('Preferences')).toBeVisible();

        await userEvent.keyboard('{Escape}');

        await expect.element(page.getByText('Preferences')).not.toBeVisible();
        expect(onToggle.mock.calls.map(([opened]) => opened)).toEqual([true, false]);
    });

    it('requests controlled dismissal and waits for the parent to close', async () => {
        const onToggle = vi.fn();
        const popover = (opened: boolean) => (
            <Popover
                opened={opened}
                trigger="click"
                target={<button type="button">Options</button>}
                onToggle={onToggle}
                closeOnEsc
            >
                Preferences
            </Popover>
        );
        const screen = await render(popover(true));

        await expect.element(page.getByText('Preferences')).toBeVisible();
        await userEvent.keyboard('{Escape}');

        expect(onToggle).toHaveBeenCalledExactlyOnceWith(false, expect.objectContaining({ key: 'Escape' }));
        await expect.element(page.getByText('Preferences')).toBeVisible();

        await screen.rerender(popover(false));

        await expect.element(page.getByText('Preferences')).not.toBeVisible();
        expect(onToggle).toHaveBeenCalledTimes(1);
    });
});
