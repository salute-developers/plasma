import React, { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { Notification } from 'src/examples/components/_beta/Notification/Notification';
import { OverlayProvider } from 'src/components/_beta/Overlay';

const NotificationDemo = () => {
    const [opened, setOpened] = useState(true);

    return (
        <>
            <button type="button">Page</button>
            <Notification opened={opened} role="alert" onClose={() => setOpened(false)}>
                Connection lost
            </Notification>
        </>
    );
};

describe('Notification', () => {
    it('stays open on Escape and outside click and closes by its button inside OverlayProvider', async () => {
        await render(
            <OverlayProvider>
                <NotificationDemo />
            </OverlayProvider>,
        );

        await expect.element(page.getByRole('alert')).toHaveTextContent('Connection lost');

        await userEvent.keyboard('{Escape}');
        await page.getByRole('button', { name: 'Page' }).click();

        await expect.element(page.getByRole('alert')).toBeInTheDocument();

        await page.getByRole('button', { name: 'Закрыть' }).click();

        await expect.element(page.getByRole('alert')).not.toBeInTheDocument();
    });
});
