import React, { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { Toast } from 'src/examples/components/_beta/Toast/Toast';
import { Modal } from 'src/examples/components/_beta/Modal/Modal';
import { OverlayProvider } from 'src/components/_beta/Overlay';

const ToastDemo = ({ duration }: { duration?: number }) => {
    const [opened, setOpened] = useState(false);

    return (
        <>
            <button type="button" onClick={() => setOpened(true)}>
                Show
            </button>
            <Toast opened={opened} duration={duration} onClose={() => setOpened(false)}>
                Changes saved
            </Toast>
        </>
    );
};

describe('Toast', () => {
    it('announces a status without taking focus and closes after duration', async () => {
        await render(<ToastDemo duration={200} />);

        const show = page.getByRole('button', { name: 'Show' });

        await show.click();

        await expect.element(page.getByRole('status')).toHaveTextContent('Changes saved');
        await expect.element(show).toHaveFocus();
        await expect.element(page.getByRole('status')).not.toBeInTheDocument();
    });

    it('pauses the timer while the pointer is over the toast', async () => {
        await render(<ToastDemo duration={300} />);

        const show = page.getByRole('button', { name: 'Show' });

        await show.click();

        const toast = page.getByRole('status');

        await expect.element(toast).toHaveTextContent('Changes saved');
        await toast.hover();
        await new Promise((resolve) => {
            setTimeout(resolve, 450);
        });

        await expect.element(toast).toBeInTheDocument();

        await show.hover();

        await expect.element(toast).not.toBeInTheDocument();
    });

    it('pauses the timer while focus is inside the toast', async () => {
        await render(
            <>
                <ToastDemo duration={300} />
                <button type="button">After</button>
            </>,
        );

        const show = page.getByRole('button', { name: 'Show' });

        await show.click();

        const toast = page.getByRole('status');
        const close = page.getByRole('button', { name: 'Закрыть' });

        await expect.element(toast).toHaveTextContent('Changes saved');
        (close.element() as HTMLElement).focus();
        await expect.element(close).toHaveFocus();
        await new Promise((resolve) => {
            setTimeout(resolve, 450);
        });

        await expect.element(toast).toBeInTheDocument();

        await page.getByRole('button', { name: 'After' }).element().focus();

        await expect.element(toast).not.toBeInTheDocument();
    });

    it('stays open when a modal opens and leaves Escape to the modal inside OverlayProvider', async () => {
        const Demo = () => {
            const [modalOpened, setModalOpened] = useState(false);

            return (
                <>
                    <ToastDemo />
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

        await page.getByRole('button', { name: 'Show' }).click();
        await page.getByRole('button', { name: 'Open modal' }).click();

        await expect.element(page.getByText('Dialog body')).toBeVisible();
        await expect.element(page.getByText('Changes saved')).toBeInTheDocument();

        await userEvent.keyboard('{Escape}');

        await expect.element(page.getByText('Dialog body')).not.toBeInTheDocument();
        await expect.element(page.getByText('Changes saved')).toBeInTheDocument();
    });

    it('stays available and closable when opened after a modal inside OverlayProvider', async () => {
        const Demo = () => {
            const [opened, setOpened] = useState(false);

            return (
                <>
                    <Modal opened onToggle={() => undefined} aria-label="Dialog">
                        Dialog body
                        <button type="button" onClick={() => setOpened(true)}>
                            Show toast
                        </button>
                    </Modal>
                    <Toast opened={opened} onClose={() => setOpened(false)}>
                        Changes saved
                    </Toast>
                </>
            );
        };

        await render(
            <OverlayProvider>
                <Demo />
            </OverlayProvider>,
        );

        await page.getByRole('button', { name: 'Show toast' }).click();

        await expect.element(page.getByRole('status')).toHaveTextContent('Changes saved');
        expect(page.getByText('Changes saved').element().closest('[inert]')).toBeNull();

        const close = page.getByRole('button', { name: 'Закрыть' });

        (close.element() as HTMLElement).focus();
        await expect.element(close).toHaveFocus();
        await userEvent.keyboard('{Enter}');

        await expect.element(page.getByRole('status')).not.toBeInTheDocument();
        await expect.element(page.getByText('Dialog body')).toBeVisible();
    });

    it('keeps the timer paused after duration changes while hovered', async () => {
        const Demo = ({ duration }: { duration: number }) => {
            const [opened, setOpened] = useState(false);

            return (
                <>
                    <button type="button" onClick={() => setOpened(true)}>
                        Show
                    </button>
                    <Toast opened={opened} duration={duration} onClose={() => setOpened(false)}>
                        Changes saved
                    </Toast>
                </>
            );
        };

        const screen = await render(<Demo duration={800} />);

        const show = page.getByRole('button', { name: 'Show' });

        await show.click();

        const toast = page.getByRole('status');

        await expect.element(toast).toHaveTextContent('Changes saved');
        await toast.hover();
        await screen.rerender(<Demo duration={300} />);
        await new Promise((resolve) => {
            setTimeout(resolve, 500);
        });

        await expect.element(toast).toBeInTheDocument();

        await show.hover();

        await expect.element(toast).not.toBeInTheDocument();
    });

    it('keeps the timer paused after duration changes while focused', async () => {
        const Demo = ({ duration }: { duration: number }) => {
            const [opened, setOpened] = useState(false);

            return (
                <>
                    <button type="button" onClick={() => setOpened(true)}>
                        Show
                    </button>
                    <Toast opened={opened} duration={duration} onClose={() => setOpened(false)}>
                        Changes saved
                    </Toast>
                    <button type="button">After</button>
                </>
            );
        };

        const screen = await render(<Demo duration={800} />);

        await page.getByRole('button', { name: 'Show' }).click();

        const toast = page.getByRole('status');
        const close = page.getByRole('button', { name: 'Закрыть' });

        await expect.element(toast).toHaveTextContent('Changes saved');
        (close.element() as HTMLElement).focus();
        await expect.element(close).toHaveFocus();
        await screen.rerender(<Demo duration={300} />);
        await new Promise((resolve) => {
            setTimeout(resolve, 500);
        });

        await expect.element(toast).toBeInTheDocument();
        await expect.element(close).toHaveFocus();

        await page.getByRole('button', { name: 'After' }).element().focus();

        await expect.element(toast).not.toBeInTheDocument();
    });

    it('stays open without duration and closes by its button', async () => {
        await render(<ToastDemo />);

        const show = page.getByRole('button', { name: 'Show' });

        await show.click();
        await expect.element(page.getByRole('status')).toHaveTextContent('Changes saved');
        await expect.element(show).toHaveFocus();

        await page.getByRole('button', { name: 'Закрыть' }).click();

        await expect.element(page.getByRole('status')).not.toBeInTheDocument();
    });
});
