import React from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { Popup, PopupProvider } from 'src/examples/components/Popup/Popup';

describe('Popup', () => {
    it('mounts and removes its content when opened changes', async () => {
        const popup = (opened: boolean) => (
            <PopupProvider>
                <Popup opened={opened} withAnimation={false}>
                    <button type="button">Action</button>
                </Popup>
            </PopupProvider>
        );
        const { rerender } = await render(popup(false));
        const action = page.getByRole('button', { name: 'Action' });

        await expect.element(action).not.toBeInTheDocument();

        await rerender(popup(true));

        await expect.element(action).toBeVisible();

        await rerender(popup(false));

        await expect.element(action).not.toBeInTheDocument();
    });
});
