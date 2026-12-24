import React, { useLayoutEffect, useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { hideToast, showToast } from 'src/examples/components/_beta/Toast/Toast';
import { Modal } from 'src/examples/components/_beta/Modal/Modal';
import { OVERLAY_HOST_ID, OverlayProvider } from 'src/components/_beta/Overlay';
import { toastClasses } from 'src/components/_beta/Toast';
import { clearToasts } from 'src/components/_beta/Toast/ToastStore';

const rootFor = (text: string) => page.getByText(text).element().closest(`.${toastClasses.root}`) as HTMLElement;
const wait = (milliseconds: number) => new Promise((resolve) => setTimeout(resolve, milliseconds));

afterEach(clearToasts);

describe('Toast', () => {
    it('shows and hides a message by its id in managed mode', async () => {
        await render(<OverlayProvider />);
        const id = showToast('File saved');
        const message = page.getByText('File saved');
        await expect.element(message).toBeInTheDocument();
        expect(rootFor('File saved').dataset.overlayMode).toBe('managed');

        hideToast(id);
        await expect.element(message).not.toBeInTheDocument();
    });

    it('shows a toast from a descendant layout effect in the provider host', async () => {
        const ShowOnMount = () => {
            useLayoutEffect(() => {
                showToast('File saved');
            }, []);

            return null;
        };

        await render(
            <OverlayProvider zIndex={9200}>
                <ShowOnMount />
            </OverlayProvider>,
        );

        await expect.element(page.getByText('File saved')).toBeInTheDocument();
        const host = rootFor('File saved').closest<HTMLElement>(`[id^="${OVERLAY_HOST_ID}-"]`);
        expect(host?.style.zIndex).toBe('9200');
    });

    it('updates an existing message in place and restarts only its timer', async () => {
        await render(<OverlayProvider />);
        const id = showToast('Uploading…', { duration: 100, loading: true });
        showToast('Other operation', { stacking: true });
        await expect.element(page.getByText('Uploading…')).toBeInTheDocument();
        const announcement = page.getByText('Uploading…').element();
        await wait(200);
        await expect.element(page.getByText('Uploading…')).toBeInTheDocument();

        expect(showToast('Uploaded', { id, duration: 200 })).toBe(id);
        await expect.element(page.getByText('Uploaded')).toBeInTheDocument();
        expect(page.getByText('Uploaded').element()).toBe(announcement);
        await expect.element(page.getByText('Uploaded')).not.toBeInTheDocument();
        await expect.element(page.getByText('Other operation')).toBeInTheDocument();
    });

    it('keeps a message with an explicit id when adding a stacked toast', async () => {
        await render(<OverlayProvider />);
        const seed = showToast('First message', { stacking: true });
        const id = `toast-${Number(seed.slice('toast-'.length)) + 2}`;
        showToast('Message with an explicit id', { id });

        expect(showToast('Stacked message', { stacking: true })).not.toBe(id);
        await expect.element(page.getByText('Message with an explicit id')).toBeInTheDocument();
        await expect.element(page.getByText('Stacked message')).toBeInTheDocument();
    });

    it('starts the timer after the entrance animation finishes', async () => {
        await render(<OverlayProvider />);
        const onClose = vi.fn();
        showToast('File saved', { duration: 80, onClose });

        await expect.element(page.getByText('File saved')).toBeInTheDocument();
        const [enter] = rootFor('File saved').getAnimations();
        // Управляем концом анимации вручную, чтобы проверка таймера не зависела от частоты кадров.
        enter.pause();
        await wait(220);
        expect(onClose).not.toHaveBeenCalled();

        enter.finish();
        await expect.element(page.getByText('File saved')).not.toBeInTheDocument();
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('pauses dismissal while the pointer or focus is inside', async () => {
        const show = () => showToast('File saved', { duration: 200 });
        await render(
            <OverlayProvider>
                <button type="button" onClick={show}>
                    Show
                </button>
            </OverlayProvider>,
        );
        const opener = page.getByRole('button', { name: 'Show' });
        await opener.click();
        const message = page.getByText('File saved');
        await expect.element(message).toBeInTheDocument();
        await expect.element(opener).toHaveFocus();
        await message.hover();
        await wait(360);
        await expect.element(message).toBeInTheDocument();

        page.getByRole('button', { name: 'Закрыть' }).element().focus();
        await opener.hover();
        await wait(360);
        await expect.element(message).toBeInTheDocument();
        opener.element().focus();
        await expect.element(message).not.toBeInTheDocument();
    });

    it('resumes dismissal when the focused close button is removed without blur', async () => {
        await render(<OverlayProvider />);
        const onClose = vi.fn();
        const id = showToast('File saved', { duration: 200, onClose });
        const close = page.getByRole('button', { name: 'Закрыть' });
        await expect.element(close).toBeInTheDocument();
        const button = close.element();
        button.focus();
        await expect.element(close).toHaveFocus();
        // Воспроизводим в Chromium отсутствие события на корне Toast при удалении кнопки.
        button.addEventListener('focusout', (event) => event.stopPropagation(), { once: true });
        await wait(400);
        expect(onClose).not.toHaveBeenCalled();

        showToast('File saved', { id, duration: 200, onClose, hasClose: false });

        await expect.element(page.getByText('File saved')).not.toBeInTheDocument();
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('restores focus after keyboard dismissal and leaves Escape to the modal', async () => {
        const Demo = () => {
            const [opened, setOpened] = useState(true);
            return (
                <Modal opened={opened} onToggle={setOpened} aria-label="Dialog">
                    <button type="button" onClick={() => showToast('File saved')}>
                        Show toast
                    </button>
                </Modal>
            );
        };

        await render(
            <OverlayProvider>
                <Demo />
            </OverlayProvider>,
        );
        const opener = page.getByRole('button', { name: 'Show toast' });
        await opener.click();
        await expect.element(page.getByText('File saved')).toBeInTheDocument();
        const close = page.elementLocator(rootFor('File saved')).getByRole('button', { name: 'Закрыть' });
        await expect.element(close).toBeInTheDocument();
        close.element().focus();
        await expect.element(close).toHaveFocus();
        await userEvent.keyboard('{Enter}');
        await expect.element(page.getByText('File saved')).not.toBeInTheDocument();
        await expect.element(opener).toHaveFocus();

        await opener.click();
        await expect.element(page.getByText('File saved')).toBeInTheDocument();
        await userEvent.keyboard('{Escape}');
        await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
        await expect.element(page.getByText('File saved')).toBeInTheDocument();
    });

    it('moves an open message to standalone when its provider unmounts', async () => {
        const { unmount } = await render(<OverlayProvider />);
        const id = showToast('File saved');
        const message = page.getByText('File saved');
        await expect.element(message).toBeInTheDocument();
        expect(rootFor('File saved').dataset.overlayMode).toBe('managed');

        await unmount();

        await expect.element(message).toBeInTheDocument();
        expect(rootFor('File saved').dataset.overlayMode).toBe('standalone');
        hideToast(id);
        await expect.element(message).not.toBeInTheDocument();
    });

    it('discards queued messages and shows the next toast after a standalone render error', async () => {
        const error = new Error('Cannot render the toast icon');
        const BrokenIcon = () => {
            throw error;
        };
        const onClose = vi.fn();
        showToast('Queued message', { stacking: true, onClose });
        await expect.element(page.getByText('Queued message')).toBeInTheDocument();
        const container = document.querySelector('[data-toast-viewport="standalone"]');
        expect(container).not.toBeNull();

        // React в dev-режиме сообщает о перехваченной ошибке рендера через window.error.
        const handleError = (event: ErrorEvent) => {
            if (event.error === error) {
                event.preventDefault();
                event.stopImmediatePropagation();
            }
        };
        window.addEventListener('error', handleError, true);
        const logError = vi.spyOn(console, 'error').mockImplementation(() => {});

        try {
            showToast('Broken message', { stacking: true, contentBefore: <BrokenIcon /> });
            await expect.poll(() => container?.isConnected).toBe(false);
            expect(logError).toHaveBeenCalledWith('Standalone Toast viewport failed', error);
        } finally {
            logError.mockRestore();
            window.removeEventListener('error', handleError, true);
        }

        showToast('File saved', { stacking: true });
        await expect.element(page.getByText('File saved')).toBeInTheDocument();
        await expect.element(page.getByText('Queued message')).not.toBeInTheDocument();
        expect(onClose).not.toHaveBeenCalled();
    });
});
