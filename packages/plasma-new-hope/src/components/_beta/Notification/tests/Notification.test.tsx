import React, { useLayoutEffect, useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { hideNotification, showNotification } from 'src/examples/components/_beta/Notification/Notification';
import { Modal } from 'src/examples/components/_beta/Modal/Modal';
import { Popover } from 'src/examples/components/_beta/Popover/Popover';
import { showToast } from 'src/examples/components/_beta/Toast/Toast';
import { OVERLAY_HOST_ID, OverlayProvider } from 'src/components/_beta/Overlay';
import { clearToasts } from 'src/components/_beta/Toast/store/ToastStore';

import { notificationClasses } from '../Notification.tokens';
import { clearNotifications } from '../store/NotificationStore';

afterEach(clearNotifications);
afterEach(clearToasts);

const messageCard = (title: string) =>
    page.elementLocator(
        page
            .getByText(title, { exact: true })
            .element()
            .closest<HTMLElement>(`.${notificationClasses.root}`) as HTMLElement,
    );

describe('Notification', () => {
    it('shows notifications from a mount layout effect in the OverlayProvider host', async () => {
        const ShowOnMount = () => {
            useLayoutEffect(() => {
                showNotification('File uploaded');
            }, []);

            return null;
        };

        await render(
            <OverlayProvider zIndex={9200}>
                <ShowOnMount />
            </OverlayProvider>,
        );

        const message = page.getByText('File uploaded');
        await expect.element(message).toBeInTheDocument();
        expect(message.element().closest<HTMLElement>(`[id^="${OVERLAY_HOST_ID}-"]`)?.style.zIndex).toBe('9200');
    });

    it('stacks notifications by default and moves only the updated notification to a new position', async () => {
        await render(<OverlayProvider />);

        const first = showNotification('File uploaded', { position: 'top-left' });
        const second = showNotification('Report ready', { position: 'top-left' });

        expect(first).not.toBe(second);
        await expect.element(page.getByText('File uploaded')).toBeInTheDocument();
        await expect.element(page.getByText('Report ready')).toBeInTheDocument();

        expect(showNotification('File published', { id: first, position: 'bottom' })).toBe(first);

        await expect.element(page.getByText('File uploaded')).not.toBeInTheDocument();
        await expect.element(page.getByText('File published')).toBeInTheDocument();
        expect(page.getByText('File published').element().closest('[data-position="bottom"]')).not.toBeNull();
        expect(page.getByText('Report ready').element().closest('[data-position="top-left"]')).not.toBeNull();

        hideNotification(first);
        await expect.element(page.getByText('File published')).not.toBeInTheDocument();
        await expect.element(page.getByText('Report ready')).toBeInTheDocument();
    });

    it('applies pixel and percentage widths and limits cards to the available stack width', async () => {
        await render(<OverlayProvider />);

        const notification = page.getByTestId('notification');
        const options = { 'data-testid': 'notification', position: 'top' } as const;
        const id = showNotification('Report ready', { ...options, width: 420 });
        await expect.element(notification).toBeVisible();
        expect(notification.element().getBoundingClientRect().width).toBe(420);

        showNotification('File uploaded', { ...options, id, width: '50%' });
        await expect.element(notification).toHaveTextContent('File uploaded');
        const stack = notification.element().closest('[data-position="top"]') as HTMLElement;
        expect(notification.element().getBoundingClientRect().width).toBeCloseTo(stack.clientWidth / 2);

        showNotification('File published', { ...options, id, width: '200vw' });
        await expect.element(notification).toHaveTextContent('File published');
        expect(notification.element().getBoundingClientRect().width).toBeCloseTo(stack.clientWidth);
    });

    it('keeps an actionable notification open and restores focus after the action closes it', async () => {
        const onClose = vi.fn();
        const onAction = vi.fn();
        const show = () => {
            const id = showNotification('File uploaded', {
                duration: 0,
                onClose,
                actions: (
                    <button
                        type="button"
                        onClick={() => {
                            onAction();
                            hideNotification(id);
                        }}
                    >
                        Open file
                    </button>
                ),
            });
        };

        await render(
            <OverlayProvider>
                <button type="button" onClick={show}>
                    Upload
                </button>
            </OverlayProvider>,
        );

        const trigger = page.getByRole('button', { name: 'Upload' });
        await trigger.click();
        const action = page.getByRole('button', { name: 'Open file' });
        await expect.element(action).toBeVisible();
        const card = action.element().closest('[data-layout]');
        await Promise.all(card?.getAnimations().map((animation) => animation.finished) ?? []);
        expect(onClose).not.toHaveBeenCalled();

        await userEvent.tab();
        await expect.element(action).toHaveFocus();
        await userEvent.keyboard('{Enter}');

        expect(onAction).toHaveBeenCalledTimes(1);
        await expect.element(page.getByText('File uploaded')).not.toBeInTheDocument();
        await expect.element(trigger).toHaveFocus();
    });

    it('dismisses a notification without actions when its timer expires', async () => {
        await render(<OverlayProvider />);
        const onClose = vi.fn();

        showNotification('File uploaded', { duration: 50, onClose });

        await expect.element(page.getByText('File uploaded')).toBeInTheDocument();
        await expect.element(page.getByText('File uploaded')).not.toBeInTheDocument();
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('stays open on Escape and outside click and closes by its button inside OverlayProvider', async () => {
        await render(
            <OverlayProvider>
                <button type="button">Page</button>
            </OverlayProvider>,
        );

        showNotification('Connection lost', { role: 'alert' });
        await expect.element(page.getByRole('alert')).toHaveTextContent('Connection lost');

        await userEvent.keyboard('{Escape}');
        await page.getByRole('button', { name: 'Page' }).click();

        await expect.element(page.getByRole('alert')).toBeInTheDocument();

        await page.getByRole('button', { name: 'Закрыть' }).click();

        await expect.element(page.getByRole('alert')).not.toBeInTheDocument();
    });

    it('does not take focus when shown', async () => {
        await render(
            <OverlayProvider>
                <button type="button" onClick={() => showNotification('Connection lost', { role: 'alert' })}>
                    Page
                </button>
            </OverlayProvider>,
        );

        const pageButton = page.getByRole('button', { name: 'Page' });

        await pageButton.click();

        await expect.element(page.getByRole('alert')).toHaveTextContent('Connection lost');
        await expect.element(pageButton).toHaveFocus();
    });

    it('stays open when a modal opens and leaves Escape to the modal inside OverlayProvider', async () => {
        const Demo = () => {
            const [modalOpened, setModalOpened] = useState(false);

            return (
                <>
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

        showNotification('Connection lost', { role: 'alert' });
        await expect.element(page.getByRole('alert')).toHaveTextContent('Connection lost');
        await page.getByRole('button', { name: 'Open modal' }).click();

        await expect.element(page.getByText('Dialog body')).toBeVisible();
        await expect.element(page.getByRole('alert')).toHaveTextContent('Connection lost');
        expect(page.getByText('Connection lost').element().closest('[aria-hidden="true"]')).toBeNull();

        await userEvent.keyboard('{Escape}');

        await expect.element(page.getByText('Dialog body')).not.toBeInTheDocument();
        await expect.element(page.getByRole('alert')).toHaveTextContent('Connection lost');
    });

    it('stays available and closable when opened after a modal inside OverlayProvider', async () => {
        await render(
            <OverlayProvider>
                <Modal opened onToggle={() => undefined} aria-label="Dialog">
                    Dialog body
                    <button type="button" onClick={() => showNotification('Connection lost', { role: 'alert' })}>
                        Show notice
                    </button>
                </Modal>
            </OverlayProvider>,
        );

        await page.getByRole('button', { name: 'Show notice' }).click();

        await expect.element(page.getByRole('alert')).toHaveTextContent('Connection lost');
        expect(page.getByText('Connection lost').element().closest('[inert]')).toBeNull();

        const close = messageCard('Connection lost').getByRole('button', { name: 'Закрыть' });

        (close.element() as HTMLElement).focus();
        await expect.element(close).toHaveFocus();
        await userEvent.keyboard('{Enter}');

        await expect.element(page.getByRole('alert')).not.toBeInTheDocument();
        await expect.element(page.getByText('Dialog body')).toBeVisible();
    });

    it('keeps actions available above an open modal when the card has no close button', async () => {
        const action = vi.fn();
        await render(
            <OverlayProvider labels={{ close: 'Close' }}>
                <Modal opened onToggle={() => undefined} aria-label="Dialog">
                    Dialog body
                </Modal>
            </OverlayProvider>,
        );
        await expect.element(page.getByRole('dialog')).toBeVisible();
        showNotification('Report ready', {
            hasClose: false,
            actions: (
                <button type="button" onClick={action}>
                    Open report
                </button>
            ),
        });

        const button = page.getByRole('button', { name: 'Open report' });
        await button.click();
        await expect.element(button).toHaveFocus();
        expect(action).toHaveBeenCalledOnce();
    });

    it('keeps a popover open when the user presses a notification action', async () => {
        const action = vi.fn();
        await render(
            <OverlayProvider>
                <Popover defaultOpened target={<button type="button">Popover</button>}>
                    Popover content
                </Popover>
            </OverlayProvider>,
        );
        await expect.element(page.getByText('Popover content')).toBeVisible();
        showNotification('Report ready', {
            actions: (
                <button type="button" onClick={action}>
                    Open report
                </button>
            ),
        });

        await page.getByRole('button', { name: 'Open report' }).click();
        expect(action).toHaveBeenCalledOnce();
        await expect.element(page.getByText('Popover content')).toBeVisible();
    });

    it.each([true, false])('keeps other cards and the page after a slot throws (managed=%s)', async (managed) => {
        const error = new Error('Failed notification slot');
        const rendered = vi.fn();
        const Broken = () => {
            rendered();
            throw error;
        };
        const handleError = (event: ErrorEvent) => {
            if (event.error === error) event.preventDefault();
        };
        window.addEventListener('error', handleError);
        try {
            const pageContent = <button type="button">Page remains mounted</button>;
            await render(managed ? <OverlayProvider>{pageContent}</OverlayProvider> : pageContent);
            showNotification('Healthy notification');
            await expect.element(page.getByText('Healthy notification')).toBeVisible();
            const id = showNotification('Broken notification', { description: <Broken /> });
            await expect.poll(() => rendered.mock.calls.length).toBeGreaterThan(0);
            await expect.element(page.getByText('Broken notification')).not.toBeInTheDocument();
            await expect.element(page.getByText('Healthy notification')).toBeVisible();
            await expect.element(page.getByRole('button', { name: 'Page remains mounted' })).toBeVisible();
            showNotification('Recovered notification', { id });
            await expect.element(page.getByText('Recovered notification')).toBeVisible();
        } finally {
            window.removeEventListener('error', handleError);
        }
    });

    it('moves the existing queue back into a remounted provider', async () => {
        const result = await render(<OverlayProvider />);
        const id = showNotification('Report ready');
        const title = page.getByText('Report ready');
        await expect.element(title).toBeVisible();
        await result.rerender(<div />);
        await expect.poll(() => title.query()?.closest('[data-managed]')?.getAttribute('data-managed')).toBe('false');
        await result.rerender(<OverlayProvider labels={{ close: 'Close' }} />);
        await expect.poll(() => title.query()?.closest('[data-managed]')?.getAttribute('data-managed')).toBe('true');
        await expect.element(messageCard('Report ready').getByRole('button', { name: 'Close' })).toBeVisible();
        hideNotification(id);
        await expect.element(title).not.toBeInTheDocument();
    });

    it('omits empty conditional slots and lets the timer finish after replacing a focused description', async () => {
        await render(
            <OverlayProvider>
                <button type="button">Page control</button>
            </OverlayProvider>,
        );
        await page.getByRole('button', { name: 'Page control' }).hover();
        const options = { contentBefore: <span>Icon</span>, hasClose: false, image: false };
        const id = showNotification('Report ready', { ...options, description: <a href="#report">Report link</a> });
        const link = page.getByRole('link', { name: 'Report link' });
        await expect.element(link).toBeVisible();
        (link.element() as HTMLElement).focus();
        expect(messageCard('Report ready').element()).toHaveAttribute('data-image', 'false');
        showNotification('Closing report', { ...options, id, description: false, duration: 50 });
        await expect.element(page.getByText('Closing report')).toBeInTheDocument();
        expect(messageCard('Closing report').element().querySelector(`.${notificationClasses.description}`)).toBeNull();
        await expect.element(page.getByText('Closing report')).not.toBeInTheDocument();
    });

    it('preserves input state and focus when moving a card and restores focus after closing it', async () => {
        const screen = (withOpener: boolean) => (
            <OverlayProvider>
                {withOpener && <button type="button">Opener</button>}
                <button type="button">Fallback</button>
            </OverlayProvider>
        );
        const result = await render(screen(true));
        const opener = page.getByRole('button', { name: 'Opener' });
        (opener.element() as HTMLElement).focus();
        const Draft = () => {
            const [draft, setDraft] = useState('');
            return <input aria-label="Draft" value={draft} onChange={(event) => setDraft(event.target.value)} />;
        };
        const id = showNotification('Report ready', { actions: <Draft /> });
        const field = page.getByRole('textbox', { name: 'Draft' });
        await field.fill('Draft text');
        const input = field.element();
        await result.rerender(screen(false));
        showNotification('Moved report', { id, position: 'top', actions: <Draft /> });
        await expect.element(page.getByText('Moved report')).toBeVisible();
        expect(field.element()).toBe(input);
        await expect.element(field).toHaveValue('Draft text');
        await expect.element(field).toHaveFocus();
        hideNotification(id);
        await expect.element(page.getByRole('button', { name: 'Fallback' })).toHaveFocus();
    });

    it.each([true, false])(
        'orders Toast and Notification by call order in one handler (toast last=%s)',
        async (toastLast) => {
            await render(
                <OverlayProvider>
                    <button
                        type="button"
                        onClick={() => {
                            const toast = () => showToast('Saved');
                            const notification = () => showNotification('Report ready');
                            const [first, last] = toastLast ? [notification, toast] : [toast, notification];
                            first();
                            last();
                        }}
                    >
                        Show messages
                    </button>
                </OverlayProvider>,
            );

            await page.getByRole('button', { name: 'Show messages' }).click();
            const toast = page.getByText('Saved', { exact: true });
            const notification = page.getByText('Report ready', { exact: true });
            await expect.element(toast).toBeVisible();
            await expect.element(notification).toBeVisible();
            const [first, last] = toastLast ? [notification, toast] : [toast, notification];
            expect(first.element().compareDocumentPosition(last.element())).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
        },
    );

    it('announces a new notification while a modal opens during the previous notification exit', async () => {
        const result = await render(<OverlayProvider />);
        const id = showNotification('Previous report', { hasClose: false });
        await expect.element(page.getByRole('status')).toHaveTextContent('Previous report');
        const previous = messageCard('Previous report');
        hideNotification(id);
        await expect.element(previous).toHaveAttribute('data-closing', 'true');
        previous
            .element()
            .getAnimations()
            .forEach((animation) => animation.pause());
        await result.rerender(
            <OverlayProvider>
                <Modal opened onToggle={() => undefined} aria-label="Current dialog">
                    Dialog content
                </Modal>
            </OverlayProvider>,
        );
        await expect.element(page.getByRole('dialog')).toBeVisible();
        showNotification('New report', { hasClose: false });
        await expect.element(page.getByRole('status')).toHaveTextContent('New report');
        expect(messageCard('New report').element().closest('[aria-hidden="true"],[inert]')).toBeNull();
    });

    it('leaves room for a toast and scrolls an overflowing notification stack', async () => {
        await render(<OverlayProvider />);
        showToast('Toast at the bottom');
        for (let index = 0; index < 15; index += 1) {
            showNotification(`Report ${index}`, { position: 'bottom' });
        }

        await expect.element(page.getByText('Report 14')).toBeVisible();
        const stack = messageCard('Report 14').element().parentElement?.parentElement as HTMLElement;
        const toast = page.getByText('Toast at the bottom').element().getBoundingClientRect();
        await expect.poll(() => stack.getBoundingClientRect().bottom).toBeLessThan(toast.top);
        expect(stack.scrollHeight).toBeGreaterThan(stack.clientHeight);
        expect(getComputedStyle(stack).overflowY).toBe('auto');
        stack.scrollTop = -stack.scrollHeight;
        expect(stack.scrollTop).toBeLessThan(0);
    });

    it('keeps notifications in opposite corners separate on a narrow screen', async () => {
        await page.viewport(375, 800);
        try {
            await render(<OverlayProvider />);
            showNotification('Left report', { position: 'top-left' });
            showNotification('Right report', { position: 'top-right' });
            await expect.element(page.getByText('Left report')).toBeVisible();
            await expect.element(page.getByText('Right report')).toBeVisible();

            const left = messageCard('Left report').element();
            const right = messageCard('Right report').element();
            await expect
                .poll(() => left.getBoundingClientRect().top)
                .toBeGreaterThan(right.getBoundingClientRect().bottom);
        } finally {
            await page.viewport(1000, 800);
        }
    });

    it('uses a single standalone viewport for successive calls without OverlayProvider', async () => {
        showNotification('File uploaded');
        const second = showNotification('Report ready');

        await expect.element(page.getByText('File uploaded')).toBeInTheDocument();
        await expect.element(page.getByText('Report ready')).toBeInTheDocument();
        expect(document.querySelectorAll('[data-notification-viewport="standalone"]')).toHaveLength(1);

        hideNotification(second);
        await expect.element(page.getByText('Report ready')).not.toBeInTheDocument();
        await expect.element(page.getByText('File uploaded')).toBeInTheDocument();
    });
});
