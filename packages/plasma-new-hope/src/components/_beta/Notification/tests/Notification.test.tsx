import React, { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { Notification } from 'src/examples/components/_beta/Notification/Notification';
import { Modal } from 'src/examples/components/_beta/Modal/Modal';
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

    it('does not take focus when shown', async () => {
        await render(
            <>
                <button type="button">Page</button>
                <Notification opened role="alert" onClose={() => undefined}>
                    Connection lost
                </Notification>
            </>,
        );

        await page.getByRole('button', { name: 'Page' }).click();

        await expect.element(page.getByRole('alert')).toHaveTextContent('Connection lost');
        await expect.element(page.getByRole('button', { name: 'Page' })).toHaveFocus();
    });

    it('stays open when a modal opens and leaves Escape to the modal inside OverlayProvider', async () => {
        const Demo = () => {
            const [modalOpened, setModalOpened] = useState(false);

            return (
                <>
                    <Notification opened role="alert" onClose={() => undefined}>
                        Connection lost
                    </Notification>
                    <button type="button" onClick={() => setModalOpened(true)}>
                        Open modal
                    </button>
                    <Modal opened={modalOpened} onToggle={setModalOpened} aria-label="Dialog">
                        Dialog body
                    </Modal>
                </>
            );
        };

        await render(
            <OverlayProvider>
                <Demo />
            </OverlayProvider>,
        );

        await page.getByRole('button', { name: 'Open modal' }).click();

        await expect.element(page.getByText('Dialog body')).toBeVisible();
        await expect.element(page.getByText('Connection lost')).toBeInTheDocument();

        await userEvent.keyboard('{Escape}');

        await expect.element(page.getByText('Dialog body')).not.toBeInTheDocument();
        await expect.element(page.getByRole('alert')).toHaveTextContent('Connection lost');
    });
});
