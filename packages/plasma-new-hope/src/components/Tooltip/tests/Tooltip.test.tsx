import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { Tooltip } from 'src/examples/components/Tooltip/Tooltip';

describe('Tooltip', () => {
    it('opens on click and closes on Escape', async () => {
        await render(<Tooltip text="Helpful details" trigger="click" target={<button type="button">Help</button>} />);

        await page.getByRole('button', { name: 'Help' }).click();

        await expect.element(page.getByText('Helpful details')).toBeVisible();

        await userEvent.keyboard('{Escape}');

        await expect.element(page.getByText('Helpful details')).not.toBeVisible();
    });

    describe('onDismiss', () => {
        it('reports the esc reason once and waits for the parent to close', async () => {
            const onDismiss = vi.fn();
            const tooltip = (opened: boolean) => (
                <Tooltip
                    text="Helpful details"
                    target={<button type="button">Help</button>}
                    opened={opened}
                    onDismiss={onDismiss}
                />
            );
            const screen = await render(tooltip(true));

            await expect.element(page.getByText('Helpful details')).toBeVisible();

            await userEvent.keyboard('{Escape}');

            expect(onDismiss).toHaveBeenCalledExactlyOnceWith('esc');
            await expect.element(page.getByText('Helpful details')).toBeVisible();

            await screen.rerender(tooltip(false));

            await expect.element(page.getByText('Helpful details')).not.toBeVisible();
            expect(onDismiss).toHaveBeenCalledTimes(1);
        });

        it('does not report Escape when closed', async () => {
            const onDismiss = vi.fn();
            await render(
                <Tooltip text="Helpful details" target={<button type="button">Help</button>} onDismiss={onDismiss} />,
            );

            await expect.element(page.getByText('Helpful details')).not.toBeVisible();

            await userEvent.keyboard('{Escape}');

            expect(onDismiss).not.toHaveBeenCalled();
        });
    });
});
