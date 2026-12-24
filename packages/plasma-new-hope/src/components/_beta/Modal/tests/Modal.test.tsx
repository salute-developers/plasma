import React, { useRef, useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { Modal } from 'src/examples/components/_beta/Modal/Modal';
import { Popover } from 'src/examples/components/_beta/Popover/Popover';
import { Tooltip } from 'src/examples/components/_beta/Tooltip/Tooltip';
import { showToast } from 'src/examples/components/_beta/Toast/Toast';
import { Notification } from 'src/examples/components/_beta/Notification/Notification';
import { OverlayProvider } from 'src/components/_beta/Overlay';
import { clearToasts } from 'src/components/_beta/Toast/ToastStore';

const wrapStandalone = (node: React.ReactNode) => node;
const wrapManaged = (node: React.ReactNode) => <OverlayProvider>{node}</OverlayProvider>;
const modes = [
    { mode: 'standalone', wrap: wrapStandalone },
    { mode: 'managed', wrap: wrapManaged },
];

const ModalWithPopover = () => {
    const [opened, setOpened] = useState(true);

    return (
        <Modal opened={opened} onToggle={setOpened} aria-label="Dialog">
            Dialog body
            <Popover target={<button type="button">Menu</button>}>Menu content</Popover>
        </Modal>
    );
};

const clickOverlay = async (text = 'Dialog body') => {
    const overlay = page.getByText(text).element().closest('[data-overlay-mode]') as HTMLElement;

    await page.elementLocator(overlay).click({ position: { x: 5, y: 5 } });
};

const expectInsideDialog = (text: string, name = 'Dialog') => {
    const dialog = page.getByRole('dialog', { name }).element();
    const node = page.getByText(text).element();

    expect(dialog.contains(node)).toBe(true);
};

const expectBackgroundNotFocused = () => {
    const background = page.getByText('Background', { exact: true }).element();

    expect(document.activeElement).not.toBe(background);
};

const expectInert = (text: string) => {
    const node = page.getByText(text).element();

    expect(node.closest('[inert]')).not.toBeNull();
};

const expectNotInert = (text: string) => {
    const node = page.getByText(text).element();

    expect(node.closest('[inert]')).toBeNull();
};

const expectNotAriaHidden = (text: string) => {
    const node = page.getByText(text).element();

    expect(node.closest('[aria-hidden="true"]')).toBeNull();
};

describe('Modal', () => {
    describe('keepMounted', () => {
        it.each(
            modes.flatMap((mode) => [
                { ...mode, keepMounted: false, valueAfterReopen: '' },
                { ...mode, keepMounted: true, valueAfterReopen: 'Draft' },
            ]),
        )(
            'reopens with value "$valueAfterReopen" when keepMounted is $keepMounted in $mode mode',
            async ({ wrap, keepMounted, valueAfterReopen }) => {
                const Draft = () => {
                    const [value, setValue] = useState('');
                    return (
                        <input aria-label="Draft" value={value} onChange={(event) => setValue(event.target.value)} />
                    );
                };
                const Demo = () => {
                    const [opened, setOpened] = useState(false);
                    return (
                        <>
                            <button type="button" onClick={() => setOpened(true)}>
                                Open
                            </button>
                            <Modal opened={opened} onToggle={setOpened} keepMounted={keepMounted} aria-label="Dialog">
                                <Draft />
                            </Modal>
                        </>
                    );
                };

                await render(wrap(<Demo />));

                await page.getByRole('button', { name: 'Open' }).click();
                const draft = page.getByRole('textbox', { name: 'Draft' });
                await draft.fill('Draft');
                const input = draft.element();
                await page.getByRole('button', { name: 'Закрыть' }).click();

                await expect.poll(() => input.isConnected).toBe(keepMounted);

                await page.getByRole('button', { name: 'Open' }).click();

                await expect.element(draft).toHaveValue(valueAfterReopen);
            },
        );

        it.each(modes)('releases focus, background and scroll while hidden in $mode mode', async ({ wrap }) => {
            const previousOverflow = document.body.style.overflow;
            const onToggle = vi.fn();
            const onCloseRequest = vi.fn();
            const Demo = () => {
                const [opened, setOpened] = useState(false);
                return (
                    <>
                        <button type="button" onClick={() => setOpened(true)}>
                            Open
                        </button>
                        <button type="button">Background</button>
                        <Modal
                            opened={opened}
                            keepMounted
                            closePlacement="before"
                            onToggle={(value) => {
                                onToggle(value);
                                setOpened(value);
                            }}
                            onCloseRequest={onCloseRequest}
                            aria-label="Dialog"
                        >
                            Dialog body
                            <input aria-label="Draft" />
                        </Modal>
                    </>
                );
            };

            await render(wrap(<Demo />));

            await expect.element(page.getByText('Dialog body')).toBeInTheDocument();
            await expect.element(page.getByText('Dialog body')).not.toBeVisible();
            expect(document.body.style.overflow).toBe(previousOverflow);
            expectNotInert('Background');

            const open = page.getByRole('button', { name: 'Open' });
            await open.click();

            await expect.element(page.getByRole('button', { name: 'Закрыть' })).toHaveFocus();
            await expect.poll(() => document.body.style.overflow).toBe('hidden');
            expectInert('Background');

            await userEvent.keyboard('{Escape}');

            await expect.element(page.getByText('Dialog body')).toBeInTheDocument();
            await expect.element(page.getByText('Dialog body')).not.toBeVisible();
            await expect.element(open).toHaveFocus();
            await expect.poll(() => document.body.style.overflow).toBe(previousOverflow);
            expectNotInert('Background');
            await userEvent.keyboard('{Tab}');
            await expect.element(page.getByRole('button', { name: 'Background' })).toHaveFocus();
            await userEvent.keyboard('{Escape}');
            expect(onCloseRequest).toHaveBeenCalledExactlyOnceWith('escape');
            expect(onToggle).toHaveBeenCalledExactlyOnceWith(false);

            await open.click();

            await expect.element(page.getByRole('button', { name: 'Закрыть' })).toHaveFocus();
            await expect.poll(() => document.body.style.overflow).toBe('hidden');
            expectInert('Background');
        });
    });

    describe('close button', () => {
        it.each(modes)('focuses the default close button on opening in $mode mode', async ({ wrap }) => {
            await render(
                wrap(
                    <Modal opened aria-label="Dialog">
                        Dialog body
                    </Modal>,
                ),
            );

            await expect.element(page.getByRole('button', { name: 'Закрыть' })).toHaveFocus();
        });

        it.each(modes)('omits the close button for closeNone in $mode mode', async ({ wrap }) => {
            await render(
                wrap(
                    <Modal opened appearance="closeNone" aria-label="Dialog">
                        Dialog body
                    </Modal>,
                ),
            );

            await expect.element(page.getByRole('dialog', { name: 'Dialog' })).toBeVisible();
            await expect.element(page.getByRole('button', { name: 'Закрыть' })).not.toBeInTheDocument();
        });

        it.each(
            modes.flatMap((mode) => [
                { ...mode, appearance: 'closeInner' as const },
                { ...mode, appearance: 'closeOuter' as const },
            ]),
        )('requests action before closing with $appearance in $mode mode', async ({ wrap, appearance }) => {
            const onToggle = vi.fn();
            const onCloseRequest = vi.fn(() => {
                expect(onToggle).not.toHaveBeenCalled();
            });

            await render(
                wrap(
                    <Modal opened appearance={appearance} onCloseRequest={onCloseRequest} onToggle={onToggle}>
                        Dialog body
                    </Modal>,
                ),
            );

            await page.getByRole('button', { name: 'Закрыть' }).click();

            expect(onCloseRequest).toHaveBeenCalledExactlyOnceWith('action');
            expect(onToggle).toHaveBeenCalledExactlyOnceWith(false);
        });

        it.each(modes)('rejects close button requests through onCloseRequest in $mode mode', async ({ wrap }) => {
            const onCloseRequest = vi.fn(() => false);
            const onToggle = vi.fn();

            await render(
                wrap(
                    <Modal opened onCloseRequest={onCloseRequest} onToggle={onToggle} aria-label="Dialog">
                        Dialog body
                    </Modal>,
                ),
            );

            await page.getByRole('button', { name: 'Закрыть' }).click();

            await expect.element(page.getByRole('dialog', { name: 'Dialog' })).toBeVisible();
            expect(onCloseRequest).toHaveBeenCalledExactlyOnceWith('action');
            expect(onToggle).not.toHaveBeenCalled();
        });

        it.each(modes)('applies closeButtonProps and preserves closing in $mode mode', async ({ wrap }) => {
            const onCloseRequest = vi.fn();
            const onToggle = vi.fn();
            const onClick = vi.fn((event: React.MouseEvent<HTMLButtonElement>) => {
                expect(event.currentTarget.getAttribute('aria-label')).toBe('Close dialog');
                expect(onCloseRequest).not.toHaveBeenCalled();
                expect(onToggle).not.toHaveBeenCalled();
            });

            await render(
                wrap(
                    <Modal
                        opened
                        onCloseRequest={onCloseRequest}
                        onToggle={onToggle}
                        closeButtonProps={{ 'aria-label': 'Close dialog', title: 'Close', onClick }}
                    >
                        Dialog body
                    </Modal>,
                ),
            );

            const close = page.getByRole('button', { name: 'Close dialog' });
            await expect.element(close).toHaveAttribute('title', 'Close');
            await close.click();

            expect(onClick).toHaveBeenCalledOnce();
            expect(onCloseRequest).toHaveBeenCalledExactlyOnceWith('action');
            expect(onToggle).toHaveBeenCalledExactlyOnceWith(false);
        });

        it.each(modes)('honors preventDefault in closeButtonProps.onClick in $mode mode', async ({ wrap }) => {
            const onClick = vi.fn((event: React.MouseEvent<HTMLButtonElement>) => event.preventDefault());
            const onCloseRequest = vi.fn();
            const onToggle = vi.fn();

            await render(
                wrap(
                    <Modal opened closeButtonProps={{ onClick }} onCloseRequest={onCloseRequest} onToggle={onToggle}>
                        Dialog body
                    </Modal>,
                ),
            );

            await page.getByRole('button', { name: 'Закрыть' }).click();

            expect(onClick).toHaveBeenCalledOnce();
            expect(onCloseRequest).not.toHaveBeenCalled();
            expect(onToggle).not.toHaveBeenCalled();
        });

        it.each(modes)('keeps the dialog open when the close button is disabled in $mode mode', async ({ wrap }) => {
            const onClick = vi.fn();
            const onCloseRequest = vi.fn();
            const onToggle = vi.fn();

            await render(
                wrap(
                    <Modal
                        opened
                        closeButtonProps={{ disabled: true, onClick }}
                        onCloseRequest={onCloseRequest}
                        onToggle={onToggle}
                        aria-label="Dialog"
                    >
                        <button type="button">Content action</button>
                    </Modal>,
                ),
            );

            await expect.element(page.getByRole('button', { name: 'Закрыть' })).toBeDisabled();
            await expect.element(page.getByRole('button', { name: 'Content action' })).toHaveFocus();
            await userEvent.keyboard('{Shift>}{Tab}{/Shift}{Enter}');

            await expect.element(page.getByRole('dialog', { name: 'Dialog' })).toBeVisible();
            expect(onClick).not.toHaveBeenCalled();
            expect(onCloseRequest).not.toHaveBeenCalled();
            expect(onToggle).not.toHaveBeenCalled();
        });
    });

    describe('accessibility', () => {
        it.each(modes)('sets role, accessible name and description on the dialog in $mode mode', async ({ wrap }) => {
            await render(
                wrap(
                    <Modal
                        opened
                        role="alertdialog"
                        aria-labelledby="modal-heading"
                        aria-describedby="modal-description"
                    >
                        <h2 id="modal-heading">Delete project?</h2>
                        <p id="modal-description">This action cannot be undone.</p>
                    </Modal>,
                ),
            );

            const dialog = page.getByRole('alertdialog', { name: 'Delete project?' });
            await expect.element(dialog).toHaveAttribute('aria-modal', 'true');
            await expect.element(dialog).toHaveAccessibleDescription('This action cannot be undone.');
            await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
        });
    });

    describe('portal', () => {
        it.each(['id', 'ref'] as const)('uses the portal %s in Standalone', async (portalType) => {
            const Demo = () => {
                const portalRef = useRef<HTMLDivElement>(null);
                return (
                    <>
                        <div id="custom-modal-portal" ref={portalRef} />
                        <Modal
                            opened
                            portal={portalType === 'id' ? 'custom-modal-portal' : portalRef}
                            aria-label="Dialog"
                        >
                            Dialog body
                        </Modal>
                    </>
                );
            };

            await render(<Demo />);

            const dialog = page.getByRole('dialog', { name: 'Dialog' });
            await expect.element(dialog).toBeVisible();
            expect(document.getElementById('custom-modal-portal')?.contains(dialog.element())).toBe(true);
        });

        it.each(['id', 'ref'] as const)(
            'uses the provider host instead of the portal %s in Managed',
            async (portalType) => {
                const Demo = () => {
                    const portalRef = useRef<HTMLDivElement>(null);
                    return (
                        <>
                            <div id="custom-modal-portal" ref={portalRef} />
                            <Modal
                                opened
                                portal={portalType === 'id' ? 'custom-modal-portal' : portalRef}
                                aria-label="Dialog"
                            >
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

                const dialog = page.getByRole('dialog', { name: 'Dialog' });
                await expect.element(dialog).toBeVisible();
                expect(document.getElementById('custom-modal-portal')?.contains(dialog.element())).toBe(false);
                expect(dialog.element().closest('[id^="overlay-host-"]')).not.toBeNull();
            },
        );
    });

    describe('stacking and inner layers', () => {
        it('closes an inner popover first on overlay click inside OverlayProvider', async () => {
            await render(
                <OverlayProvider>
                    <ModalWithPopover />
                </OverlayProvider>,
            );

            await page.getByRole('button', { name: 'Menu' }).click();
            await expect.element(page.getByText('Menu content')).toBeVisible();

            await clickOverlay();

            await expect.element(page.getByText('Menu content')).not.toBeInTheDocument();
            await expect.element(page.getByText('Dialog body')).toBeVisible();

            await clickOverlay();

            await expect.element(page.getByText('Dialog body')).not.toBeInTheDocument();
        });

        it('closes on overlay click when a later background popover is open inside OverlayProvider', async () => {
            const Demo = () => {
                const [modalOpened, setModalOpened] = useState(true);

                return (
                    <>
                        <Modal opened={modalOpened} onToggle={setModalOpened} aria-label="Dialog">
                            Dialog body
                        </Modal>
                        <Popover defaultOpened target={<button type="button">Later</button>}>
                            Later menu
                        </Popover>
                    </>
                );
            };

            await render(
                <OverlayProvider>
                    <Demo />
                </OverlayProvider>,
            );

            await expect.element(page.getByText('Dialog body')).toBeVisible();
            await expect.element(page.getByText('Later menu')).toBeVisible();

            await clickOverlay();

            await expect.element(page.getByText('Dialog body')).not.toBeInTheDocument();
        });

        it('keeps Escape on the modal when a background popover opens later inside OverlayProvider', async () => {
            const Demo = () => {
                const [modalOpened, setModalOpened] = useState(true);

                return (
                    <>
                        <Modal opened={modalOpened} onToggle={setModalOpened} aria-label="Dialog">
                            Dialog body
                        </Modal>
                        <Popover defaultOpened outsideClick={false} target={<button type="button">Background</button>}>
                            Background menu
                        </Popover>
                    </>
                );
            };

            await render(
                <OverlayProvider>
                    <Demo />
                </OverlayProvider>,
            );

            await expect.element(page.getByText('Dialog body')).toBeVisible();
            await expect.element(page.getByText('Background menu')).toBeVisible();

            await userEvent.keyboard('{Escape}');

            await expect.element(page.getByText('Dialog body')).not.toBeInTheDocument();
            await expect.element(page.getByText('Background menu')).toBeVisible();
        });

        it.each(modes)('renders an inner popover inside the dialog tree in $mode mode', async ({ wrap }) => {
            await render(wrap(<ModalWithPopover />));

            await page.getByRole('button', { name: 'Menu' }).click();
            await expect.element(page.getByText('Menu content')).toBeVisible();

            expectInsideDialog('Menu content');
        });

        it('renders an inner tooltip inside the dialog tree inside OverlayProvider', async () => {
            await render(
                <OverlayProvider>
                    <Modal opened onToggle={() => undefined} aria-label="Dialog">
                        Dialog body
                        <Tooltip trigger="click" target={<button type="button">Help</button>}>
                            Hint text
                        </Tooltip>
                    </Modal>
                </OverlayProvider>,
            );

            await page.getByRole('button', { name: 'Help' }).click();
            await expect.element(page.getByText('Hint text')).toBeVisible();

            expectInsideDialog('Hint text');
        });

        it('keeps an inner popover fully visible while the dialog content scrolls', async () => {
            await render(
                <OverlayProvider>
                    <Modal opened onToggle={() => undefined} aria-label="Dialog">
                        <div style={{ height: '200vh' }}>Tall body</div>
                        <Popover defaultOpened outsideClick={false} target={<button type="button">Menu</button>}>
                            Menu content
                        </Popover>
                    </Modal>
                </OverlayProvider>,
            );

            const dialog = page.getByRole('dialog', { name: 'Dialog' }).element() as HTMLElement;
            const scroller = dialog.firstElementChild as HTMLElement;

            scroller.scrollTop = scroller.scrollHeight;

            await expect.element(page.getByRole('button', { name: 'Menu' })).toBeVisible();
            await expect.element(page.getByText('Menu content')).toBeVisible();

            expect(scroller.scrollHeight).toBeGreaterThan(scroller.clientHeight);
            expect(dialog.contains(page.getByText('Menu content').element())).toBe(true);
            expect(scroller.contains(page.getByText('Menu content').element())).toBe(false);

            const dialogRect = dialog.getBoundingClientRect();
            const menuRect = page.getByText('Menu content').element().getBoundingClientRect();

            expect(menuRect.bottom > dialogRect.bottom || menuRect.top < dialogRect.top).toBe(true);
        });

        it('closes an inner popover on Escape before the modal inside OverlayProvider', async () => {
            const Demo = () => {
                const [opened, setOpened] = useState(true);

                return (
                    <Modal opened={opened} onToggle={setOpened} aria-label="Dialog">
                        Dialog body
                        <Popover defaultOpened outsideClick={false} target={<button type="button">Menu</button>}>
                            Menu content
                        </Popover>
                    </Modal>
                );
            };

            await render(
                <OverlayProvider>
                    <Demo />
                </OverlayProvider>,
            );

            await expect.element(page.getByText('Menu content')).toBeVisible();

            await userEvent.keyboard('{Escape}');

            await expect.element(page.getByText('Menu content')).not.toBeInTheDocument();
            await expect.element(page.getByText('Dialog body')).toBeVisible();

            await userEvent.keyboard('{Escape}');

            await expect.element(page.getByText('Dialog body')).not.toBeInTheDocument();
        });

        it('closes an inner tooltip on Escape before the modal inside OverlayProvider', async () => {
            const onToggle = vi.fn();

            await render(
                <OverlayProvider>
                    <Modal opened onToggle={onToggle} aria-label="Dialog">
                        Dialog body
                        <Tooltip trigger="click" target={<button type="button">Help</button>}>
                            Hint text
                        </Tooltip>
                    </Modal>
                </OverlayProvider>,
            );

            await page.getByRole('button', { name: 'Help' }).click();
            await expect.element(page.getByText('Hint text')).toBeVisible();

            await userEvent.keyboard('{Escape}');

            await expect.element(page.getByText('Hint text')).not.toBeInTheDocument();
            await expect.element(page.getByText('Dialog body')).toBeVisible();
            expect(onToggle).not.toHaveBeenCalled();
        });

        it('closes background popover and tooltip when a modal opens inside OverlayProvider', async () => {
            const Demo = () => {
                const [opened, setOpened] = useState(false);

                return (
                    <>
                        <Popover defaultOpened outsideClick={false} target={<button type="button">Menu</button>}>
                            Background menu
                        </Popover>
                        <Tooltip trigger="click" target={<button type="button">Help</button>}>
                            Background hint
                        </Tooltip>
                        <button type="button" onClick={() => setOpened(true)}>
                            Open
                        </button>
                        <Modal opened={opened} onToggle={setOpened} aria-label="Dialog">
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

            await page.getByRole('button', { name: 'Help' }).click();
            await expect.element(page.getByText('Background menu')).toBeVisible();
            await expect.element(page.getByText('Background hint')).toBeVisible();

            await page.getByRole('button', { name: 'Open' }).click();

            await expect.element(page.getByText('Dialog body')).toBeVisible();
            await expect.element(page.getByText('Background menu')).not.toBeInTheDocument();
            await expect.element(page.getByText('Background hint')).not.toBeInTheDocument();
        });

        it('closes an inner popover when the owner modal unmounts', async () => {
            const Demo = () => {
                const [opened, setOpened] = useState(true);

                return (
                    <Modal opened={opened} onToggle={setOpened} aria-label="Dialog">
                        Dialog body
                        <Popover defaultOpened outsideClick={false} target={<button type="button">Menu</button>}>
                            Menu content
                        </Popover>
                        <button type="button" onClick={() => setOpened(false)}>
                            Close
                        </button>
                    </Modal>
                );
            };

            await render(
                <OverlayProvider>
                    <Demo />
                </OverlayProvider>,
            );

            await expect.element(page.getByText('Menu content')).toBeVisible();

            await page.getByRole('button', { name: 'Close' }).click();

            await expect.element(page.getByText('Dialog body')).not.toBeInTheDocument();
            await expect.element(page.getByText('Menu content')).not.toBeInTheDocument();
        });
    });

    describe('modality', () => {
        it.each(modes)('makes the background inert while open in $mode mode', async ({ wrap }) => {
            const Demo = () => {
                const [opened, setOpened] = useState(true);

                return (
                    <>
                        <button type="button">Background</button>
                        <Modal opened={opened} onToggle={setOpened} aria-label="Dialog">
                            Dialog body
                            <button type="button" onClick={() => setOpened(false)}>
                                Close
                            </button>
                        </Modal>
                    </>
                );
            };

            await render(wrap(<Demo />));

            await expect.element(page.getByText('Dialog body')).toBeVisible();
            expectInert('Background');
            expectNotInert('Dialog body');
            expectNotInert('Close');

            await page.getByRole('button', { name: 'Close' }).click();

            await expect.element(page.getByText('Dialog body')).not.toBeInTheDocument();
            expectNotInert('Background');
        });

        it.each(modes)('makes the parent dialog inert while a nested modal is open in $mode mode', async ({ wrap }) => {
            const Demo = () => {
                const [childOpened, setChildOpened] = useState(true);

                return (
                    <>
                        <button type="button">Background</button>
                        <Modal opened onToggle={() => undefined} aria-label="Parent">
                            Parent body
                            <button type="button">Open child</button>
                            <Modal opened={childOpened} onToggle={setChildOpened} aria-label="Child">
                                Child body
                                <button type="button" onClick={() => setChildOpened(false)}>
                                    Close child
                                </button>
                            </Modal>
                        </Modal>
                    </>
                );
            };

            await render(wrap(<Demo />));

            await expect.element(page.getByText('Child body')).toBeVisible();
            expectInert('Background');
            expectInert('Parent body');
            expectNotInert('Child body');

            await page.getByRole('button', { name: 'Close child' }).click();

            await expect.element(page.getByText('Child body')).not.toBeInTheDocument();
            expectInert('Background');
            expectNotInert('Parent body');
        });

        it('keeps an inner popover available while the modal is open', async () => {
            await render(
                <OverlayProvider>
                    <button type="button">Background</button>
                    <Modal opened onToggle={() => undefined} aria-label="Dialog">
                        Dialog body
                        <Popover defaultOpened outsideClick={false} target={<button type="button">Menu</button>}>
                            Menu content
                        </Popover>
                    </Modal>
                </OverlayProvider>,
            );

            await expect.element(page.getByText('Menu content')).toBeVisible();

            expectNotInert('Menu content');
            expectInert('Background');
        });

        it('keeps a later background popover open and inert', async () => {
            await render(
                <OverlayProvider>
                    <Modal opened onToggle={() => undefined} aria-label="Dialog">
                        Dialog body
                    </Modal>
                    <Popover defaultOpened outsideClick={false} target={<button type="button">Later</button>}>
                        Later menu
                    </Popover>
                </OverlayProvider>,
            );

            await expect.element(page.getByText('Later menu')).toBeVisible();

            expectInert('Later menu');
            expectNotInert('Dialog body');
        });

        // Сначала Managed, поскольку Standalone сохраняет viewport на время жизни страницы.
        describe.each([...modes].reverse())('with toast in $mode mode', ({ mode, wrap }) => {
            afterEach(clearToasts);

            it('keeps toast and notification outside inert and aria-hidden while a modal is open', async () => {
                await render(
                    wrap(
                        <>
                            <button type="button">Background</button>
                            <Notification
                                opened
                                role="alert"
                                closeLabel="Закрыть уведомление"
                                onClose={() => undefined}
                            >
                                Connection lost
                            </Notification>
                            <Modal opened onToggle={() => undefined} aria-label="Dialog">
                                Dialog body
                            </Modal>
                        </>,
                    ),
                );

                await expect.element(page.getByText('Dialog body')).toBeVisible();
                showToast('Saved');

                const message = page.getByText('Saved');
                await expect.element(message).toBeInTheDocument();
                expect(message.element().closest('[data-overlay-mode]')?.getAttribute('data-overlay-mode')).toBe(mode);
                expectInert('Background');
                expectNotInert('Saved');
                expectNotInert('Connection lost');
                expectNotAriaHidden('Saved');
                expectNotAriaHidden('Connection lost');
                const close = page.getByRole('button', { name: 'Закрыть', exact: true });
                await expect.element(close).toBeVisible();
                close.element().focus();
                await expect.element(close).toHaveFocus();
                await close.click();
                await expect.element(message).not.toBeInTheDocument();
            });

            it('keeps the close button of an already shown toast focusable', async () => {
                const Demo = () => {
                    const [opened, setOpened] = useState(false);

                    return (
                        <>
                            <button type="button" onClick={() => setOpened(true)}>
                                Open
                            </button>
                            <Modal opened={opened} onToggle={setOpened} aria-label="Dialog">
                                Dialog body
                            </Modal>
                        </>
                    );
                };

                await render(wrap(<Demo />));
                showToast('Saved');

                const close = page.getByRole('button', { name: 'Закрыть', exact: true });
                await expect.element(close).toBeVisible();
                await page.getByRole('button', { name: 'Open' }).click();
                await expect.element(page.getByText('Dialog body')).toBeVisible();
                close.element().focus();
                await expect.element(close).toHaveFocus();
                await userEvent.keyboard('{Enter}');
                await expect.element(page.getByText('Saved')).not.toBeInTheDocument();
            });
        });
    });

    describe('lockScroll', () => {
        it.each(modes)('locks page scroll while open and restores it after close in $mode mode', async ({ wrap }) => {
            const previousOverflow = document.body.style.overflow;
            const Demo = () => {
                const [opened, setOpened] = useState(false);

                return (
                    <>
                        <button type="button" onClick={() => setOpened(true)}>
                            Open
                        </button>
                        <Modal opened={opened} onToggle={setOpened} aria-label="Dialog">
                            Dialog body
                            <button type="button" onClick={() => setOpened(false)}>
                                Close
                            </button>
                        </Modal>
                    </>
                );
            };

            await render(wrap(<Demo />));

            expect(document.body.style.overflow).toBe(previousOverflow);

            await page.getByRole('button', { name: 'Open' }).click();
            await expect.element(page.getByText('Dialog body')).toBeVisible();
            await expect.poll(() => document.body.style.overflow).toBe('hidden');

            await page.getByRole('button', { name: 'Close' }).click();

            await expect.element(page.getByText('Dialog body')).not.toBeInTheDocument();
            await expect.poll(() => document.body.style.overflow).toBe(previousOverflow);
        });

        it('keeps page scroll locked until the last nested modal closes', async () => {
            const previousOverflow = document.body.style.overflow;
            const Demo = () => {
                const [parentOpened, setParentOpened] = useState(true);
                const [childOpened, setChildOpened] = useState(true);

                return (
                    <OverlayProvider>
                        <Modal opened={parentOpened} onToggle={setParentOpened} aria-label="Parent">
                            Parent body
                            <button type="button" onClick={() => setParentOpened(false)}>
                                Close parent
                            </button>
                            <Modal opened={childOpened} onToggle={setChildOpened} aria-label="Child">
                                Child body
                                <button type="button" onClick={() => setChildOpened(false)}>
                                    Close child
                                </button>
                            </Modal>
                        </Modal>
                    </OverlayProvider>
                );
            };

            await render(<Demo />);

            await expect.poll(() => document.body.style.overflow).toBe('hidden');

            await page.getByRole('button', { name: 'Close child' }).click();

            await expect.element(page.getByText('Child body')).not.toBeInTheDocument();
            expect(document.body.style.overflow).toBe('hidden');

            await page.getByRole('button', { name: 'Close parent' }).click();

            await expect.element(page.getByText('Parent body')).not.toBeInTheDocument();
            await expect.poll(() => document.body.style.overflow).toBe(previousOverflow);
        });

        it.each(modes)('does not lock page scroll when lockScroll is false in $mode mode', async ({ wrap }) => {
            const previousOverflow = document.body.style.overflow;

            await render(
                wrap(
                    <Modal opened lockScroll={false} onToggle={() => undefined} aria-label="Dialog">
                        Dialog body
                    </Modal>,
                ),
            );

            await expect.element(page.getByText('Dialog body')).toBeVisible();
            expect(document.body.style.overflow).toBe(previousOverflow);
        });

        it('keeps the parent lock when the nested modal does not lock scroll', async () => {
            const previousOverflow = document.body.style.overflow;

            await render(
                <OverlayProvider>
                    <Modal opened onToggle={() => undefined} aria-label="Parent">
                        Parent body
                        <Modal opened lockScroll={false} onToggle={() => undefined} aria-label="Child">
                            Child body
                        </Modal>
                    </Modal>
                </OverlayProvider>,
            );

            await expect.element(page.getByText('Child body')).toBeVisible();
            expect(document.body.style.overflow).toBe('hidden');
            expect(previousOverflow).not.toBe('hidden');
        });
    });

    describe('closing', () => {
        it.each(modes)('closes on overlay click in $mode mode', async ({ wrap }) => {
            const onToggle = vi.fn();
            const onCloseRequest = vi.fn();
            const Demo = () => {
                const [opened, setOpened] = useState(true);

                return (
                    <Modal
                        opened={opened}
                        onToggle={(nextOpened) => {
                            onToggle(nextOpened);
                            setOpened(nextOpened);
                        }}
                        onCloseRequest={onCloseRequest}
                        aria-label="Dialog"
                    >
                        Dialog body
                    </Modal>
                );
            };

            await render(wrap(<Demo />));

            await clickOverlay();

            await expect.element(page.getByText('Dialog body')).not.toBeInTheDocument();
            expect(onCloseRequest).toHaveBeenCalledExactlyOnceWith('outside');
            expect(onToggle).toHaveBeenCalledExactlyOnceWith(false);
        });

        it.each(modes)(
            'does not close on overlay click when closeOnOverlayClick is false in $mode mode',
            async ({ wrap }) => {
                const onCloseRequest = vi.fn();

                await render(
                    wrap(
                        <Modal
                            opened
                            closeOnOverlayClick={false}
                            onToggle={() => undefined}
                            onCloseRequest={onCloseRequest}
                            aria-label="Dialog"
                        >
                            Dialog body
                        </Modal>,
                    ),
                );

                await clickOverlay();

                await expect.element(page.getByText('Dialog body')).toBeVisible();
                expect(onCloseRequest).not.toHaveBeenCalled();
            },
        );

        it('does not close when the dialog content is clicked', async () => {
            const onToggle = vi.fn();

            await render(
                <Modal opened onToggle={onToggle} aria-label="Dialog">
                    Dialog body
                </Modal>,
            );

            await page.getByText('Dialog body').click();

            await expect.element(page.getByText('Dialog body')).toBeVisible();
            expect(onToggle).not.toHaveBeenCalled();
        });

        it.each(modes)('keeps the dialog open on Escape when closeOnEsc is false in $mode mode', async ({ wrap }) => {
            const onToggle = vi.fn();
            const onCloseRequest = vi.fn();

            await render(
                wrap(
                    <Modal
                        opened
                        closeOnEsc={false}
                        onToggle={onToggle}
                        onCloseRequest={onCloseRequest}
                        aria-label="Dialog"
                    >
                        Dialog body
                    </Modal>,
                ),
            );

            await userEvent.keyboard('{Escape}');

            await expect.element(page.getByText('Dialog body')).toBeVisible();
            expect(onToggle).not.toHaveBeenCalled();
            expect(onCloseRequest).not.toHaveBeenCalled();
        });

        it('does not close the parent modal when the nested modal ignores Escape', async () => {
            const onParentToggle = vi.fn();
            const onChildToggle = vi.fn();

            await render(
                <OverlayProvider>
                    <Modal opened onToggle={onParentToggle} aria-label="Parent">
                        Parent body
                        <Modal opened closeOnEsc={false} onToggle={onChildToggle} aria-label="Child">
                            Child body
                        </Modal>
                    </Modal>
                </OverlayProvider>,
            );

            await userEvent.keyboard('{Escape}');

            await expect.element(page.getByText('Child body')).toBeVisible();
            await expect.element(page.getByText('Parent body')).toBeVisible();
            expect(onParentToggle).not.toHaveBeenCalled();
            expect(onChildToggle).not.toHaveBeenCalled();
        });

        it.each(modes)('rejects Escape close via onCloseRequest in $mode mode', async ({ wrap }) => {
            const onCloseRequest = vi.fn(() => false);
            const onToggle = vi.fn();

            await render(
                wrap(
                    <Modal opened onToggle={onToggle} onCloseRequest={onCloseRequest} aria-label="Dialog">
                        Dialog body
                    </Modal>,
                ),
            );

            await userEvent.keyboard('{Escape}');

            await expect.element(page.getByText('Dialog body')).toBeVisible();
            expect(onCloseRequest).toHaveBeenCalledExactlyOnceWith('escape');
            expect(onToggle).not.toHaveBeenCalled();
        });

        it('does not close the parent when the nested modal rejects Escape', async () => {
            const onCloseRequest = vi.fn(() => false);
            const onParentToggle = vi.fn();
            const onChildToggle = vi.fn();

            await render(
                <OverlayProvider>
                    <Modal opened onToggle={onParentToggle} aria-label="Parent">
                        Parent body
                        <Modal opened onToggle={onChildToggle} onCloseRequest={onCloseRequest} aria-label="Child">
                            Child body
                        </Modal>
                    </Modal>
                </OverlayProvider>,
            );

            await userEvent.keyboard('{Escape}');

            await expect.element(page.getByText('Child body')).toBeVisible();
            await expect.element(page.getByText('Parent body')).toBeVisible();
            expect(onCloseRequest).toHaveBeenCalledExactlyOnceWith('escape');
            expect(onParentToggle).not.toHaveBeenCalled();
            expect(onChildToggle).not.toHaveBeenCalled();
        });

        it.each(modes)('rejects overlay close via onCloseRequest in $mode mode', async ({ wrap }) => {
            const onCloseRequest = vi.fn(() => false);
            const onToggle = vi.fn();

            await render(
                wrap(
                    <Modal opened onToggle={onToggle} onCloseRequest={onCloseRequest} aria-label="Dialog">
                        Dialog body
                    </Modal>,
                ),
            );

            await clickOverlay();

            await expect.element(page.getByText('Dialog body')).toBeVisible();
            expect(onCloseRequest).toHaveBeenCalledExactlyOnceWith('outside');
            expect(onToggle).not.toHaveBeenCalled();
        });

        it('leaves Escape to local content when the event is already prevented', async () => {
            const onToggle = vi.fn();

            await render(
                <OverlayProvider>
                    <Modal opened onToggle={onToggle} aria-label="Dialog">
                        <button
                            type="button"
                            onKeyDown={(event) => {
                                if (event.key === 'Escape') {
                                    event.preventDefault();
                                }
                            }}
                        >
                            Inner
                        </button>
                    </Modal>
                </OverlayProvider>,
            );

            await expect.element(page.getByRole('button', { name: 'Inner' })).toHaveFocus();
            await userEvent.keyboard('{Escape}');

            await expect.element(page.getByRole('dialog', { name: 'Dialog' })).toBeVisible();
            expect(onToggle).not.toHaveBeenCalled();
        });
    });

    describe('focus', () => {
        it.each(modes)('returns focus to the opener after Escape in $mode mode', async ({ wrap }) => {
            const Demo = () => {
                const [opened, setOpened] = useState(false);

                return (
                    <>
                        <button type="button" onClick={() => setOpened(true)}>
                            Open
                        </button>
                        <Modal opened={opened} onToggle={setOpened} aria-label="Dialog">
                            <button type="button">First</button>
                        </Modal>
                    </>
                );
            };

            await render(wrap(<Demo />));

            const open = page.getByRole('button', { name: 'Open' });

            await open.click();
            await expect.element(page.getByRole('button', { name: 'First' })).toHaveFocus();

            await userEvent.keyboard('{Escape}');

            await expect.element(page.getByRole('dialog', { name: 'Dialog' })).not.toBeInTheDocument();
            await expect.element(open).toHaveFocus();
        });

        it('returns focus to the opener after the inner close button', async () => {
            const Demo = () => {
                const [opened, setOpened] = useState(false);

                return (
                    <>
                        <button type="button" onClick={() => setOpened(true)}>
                            Open
                        </button>
                        <Modal opened={opened} onToggle={setOpened} aria-label="Dialog">
                            <button type="button" onClick={() => setOpened(false)}>
                                Close
                            </button>
                        </Modal>
                    </>
                );
            };

            await render(
                <OverlayProvider>
                    <Demo />
                </OverlayProvider>,
            );

            const open = page.getByRole('button', { name: 'Open' });

            await open.click();
            await page.getByRole('button', { name: 'Close' }).click();

            await expect.element(page.getByRole('dialog', { name: 'Dialog' })).not.toBeInTheDocument();
            await expect.element(open).toHaveFocus();
        });

        it.each(modes)('moves initial focus to initialFocusRef in $mode mode', async ({ wrap }) => {
            const Demo = () => {
                const initialRef = useRef<HTMLInputElement>(null);

                return (
                    <Modal opened onToggle={() => undefined} initialFocusRef={initialRef} aria-label="Dialog">
                        <button type="button">First</button>
                        <input ref={initialRef} aria-label="Name" />
                    </Modal>
                );
            };

            await render(wrap(<Demo />));

            await expect.element(page.getByRole('textbox', { name: 'Name' })).toHaveFocus();
        });

        it('focuses the dialog when it has no tabbable content', async () => {
            await render(
                <Modal appearance="closeNone" opened onToggle={() => undefined} aria-label="Dialog">
                    Dialog body
                </Modal>,
            );

            await expect.element(page.getByRole('dialog', { name: 'Dialog' })).toHaveFocus();
        });

        it.each(modes)('returns focus to focusAfterRef after close in $mode mode', async ({ wrap }) => {
            const Demo = () => {
                const [opened, setOpened] = useState(false);
                const afterRef = useRef<HTMLButtonElement>(null);

                return (
                    <>
                        <button type="button" onClick={() => setOpened(true)}>
                            Open
                        </button>
                        <button type="button" ref={afterRef}>
                            After
                        </button>
                        <Modal opened={opened} onToggle={setOpened} focusAfterRef={afterRef} aria-label="Dialog">
                            <button type="button">First</button>
                        </Modal>
                    </>
                );
            };

            await render(wrap(<Demo />));

            await page.getByRole('button', { name: 'Open' }).click();
            await expect.element(page.getByRole('button', { name: 'First' })).toHaveFocus();

            await userEvent.keyboard('{Escape}');

            await expect.element(page.getByRole('dialog', { name: 'Dialog' })).not.toBeInTheDocument();
            await expect.element(page.getByRole('button', { name: 'After' })).toHaveFocus();
        });

        it('returns focus to focusAfterRef when the opener disappears', async () => {
            const Demo = () => {
                const [opened, setOpened] = useState(false);
                const [showOpener, setShowOpener] = useState(true);
                const afterRef = useRef<HTMLButtonElement>(null);

                return (
                    <>
                        {showOpener && (
                            <button type="button" onClick={() => setOpened(true)}>
                                Open
                            </button>
                        )}
                        <button type="button" ref={afterRef}>
                            After
                        </button>
                        <Modal
                            opened={opened}
                            onToggle={(nextOpened) => {
                                setOpened(nextOpened);
                                if (!nextOpened) {
                                    setShowOpener(false);
                                }
                            }}
                            focusAfterRef={afterRef}
                            aria-label="Dialog"
                        >
                            <button type="button">First</button>
                        </Modal>
                    </>
                );
            };

            await render(
                <OverlayProvider>
                    <Demo />
                </OverlayProvider>,
            );

            await page.getByRole('button', { name: 'Open' }).click();
            await userEvent.keyboard('{Escape}');

            await expect.element(page.getByRole('button', { name: 'Open' })).not.toBeInTheDocument();
            await expect.element(page.getByRole('button', { name: 'After' })).toHaveFocus();
        });

        it('keeps a connected focus target after close when the opener disappears', async () => {
            const Demo = () => {
                const [opened, setOpened] = useState(false);
                const [showOpener, setShowOpener] = useState(true);

                return (
                    <>
                        {showOpener && (
                            <button type="button" onClick={() => setOpened(true)}>
                                Open
                            </button>
                        )}
                        <Modal
                            opened={opened}
                            onToggle={(nextOpened) => {
                                setOpened(nextOpened);
                                if (!nextOpened) {
                                    setShowOpener(false);
                                }
                            }}
                            aria-label="Dialog"
                        >
                            <button type="button">First</button>
                        </Modal>
                    </>
                );
            };

            await render(
                <OverlayProvider>
                    <Demo />
                </OverlayProvider>,
            );

            await page.getByRole('button', { name: 'Open' }).click();
            await expect.element(page.getByRole('button', { name: 'First' })).toHaveFocus();

            await userEvent.keyboard('{Escape}');

            await expect.element(page.getByRole('dialog', { name: 'Dialog' })).not.toBeInTheDocument();
            await expect.element(page.getByRole('button', { name: 'Open' })).not.toBeInTheDocument();
            await expect
                .poll(() => {
                    const active = document.activeElement as HTMLElement | null;

                    return Boolean(
                        active &&
                            active.isConnected &&
                            !(active.getAttribute('aria-hidden') === 'true' && active.tabIndex === -1),
                    );
                })
                .toBe(true);
        });

        it.each(modes)('keeps Tab and Shift+Tab inside the dialog in $mode mode', async ({ wrap }) => {
            const Demo = () => {
                const [opened, setOpened] = useState(false);

                return (
                    <>
                        <button type="button">Background</button>
                        <button type="button" onClick={() => setOpened(true)}>
                            Open
                        </button>
                        <Modal appearance="closeNone" opened={opened} onToggle={setOpened} aria-label="Dialog">
                            <button type="button">First</button>
                            <button type="button">Last</button>
                        </Modal>
                    </>
                );
            };

            await render(wrap(<Demo />));

            await page.getByRole('button', { name: 'Open' }).click();

            const first = page.getByRole('button', { name: 'First' });
            const last = page.getByRole('button', { name: 'Last' });

            await expect.element(first).toHaveFocus();

            await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
            await expect.element(last).toHaveFocus();
            expectBackgroundNotFocused();

            await userEvent.keyboard('{Tab}');
            await expect.element(first).toHaveFocus();
            expectBackgroundNotFocused();
        });

        it('lets Tab reach an inner popover button and keeps it inside the dialog', async () => {
            const Demo = () => {
                const [opened, setOpened] = useState(true);

                return (
                    <>
                        <button type="button">Background</button>
                        <Modal opened={opened} onToggle={setOpened} aria-label="Dialog">
                            <button type="button">First</button>
                            <Popover defaultOpened outsideClick={false} target={<button type="button">Menu</button>}>
                                <button type="button">Action</button>
                            </Popover>
                        </Modal>
                    </>
                );
            };

            await render(
                <OverlayProvider>
                    <Demo />
                </OverlayProvider>,
            );

            const action = page.getByRole('button', { name: 'Action' });

            await expect.element(action).toBeVisible();
            await expect
                .poll(async () => {
                    if (document.activeElement !== action.element()) {
                        await userEvent.keyboard('{Tab}');
                    }

                    return document.activeElement === action.element();
                })
                .toBe(true);

            await expect.element(action).toHaveFocus();
            expectBackgroundNotFocused();

            await userEvent.keyboard('{Tab}');
            expectBackgroundNotFocused();
            expect(page.getByRole('dialog', { name: 'Dialog' }).element().contains(document.activeElement)).toBe(true);
        });

        it('returns focus to the parent dialog after the nested modal closes', async () => {
            const Demo = () => {
                const [parentOpened, setParentOpened] = useState(true);
                const [childOpened, setChildOpened] = useState(false);

                return (
                    <>
                        <button type="button">Background</button>
                        <Modal opened={parentOpened} onToggle={setParentOpened} aria-label="Parent">
                            <button type="button" onClick={() => setChildOpened(true)}>
                                Open child
                            </button>
                            <Modal opened={childOpened} onToggle={setChildOpened} aria-label="Child">
                                <button type="button" onClick={() => setChildOpened(false)}>
                                    Close child
                                </button>
                            </Modal>
                        </Modal>
                    </>
                );
            };

            await render(
                <OverlayProvider>
                    <Demo />
                </OverlayProvider>,
            );

            const openChild = page.getByRole('button', { name: 'Open child' });

            await expect.element(openChild).toHaveFocus();
            await openChild.click();
            await expect.element(page.getByRole('button', { name: 'Close child' })).toHaveFocus();

            await userEvent.keyboard('{Escape}');

            await expect.element(page.getByRole('dialog', { name: 'Child' })).not.toBeInTheDocument();
            await expect.element(openChild).toHaveFocus();

            await userEvent.keyboard('{Tab}');
            expectBackgroundNotFocused();
            expect(page.getByRole('dialog', { name: 'Parent' }).element().contains(document.activeElement)).toBe(true);
        });

        it('keeps focus inside the dialog after the focused control is removed', async () => {
            const Demo = () => {
                const [showFirst, setShowFirst] = useState(true);

                React.useEffect(() => {
                    const timer = window.setTimeout(() => setShowFirst(false), 300);

                    return () => window.clearTimeout(timer);
                }, []);

                return (
                    <Modal opened onToggle={() => undefined} aria-label="Dialog">
                        {showFirst && <button type="button">Remove me</button>}
                        <button type="button">Stay</button>
                    </Modal>
                );
            };

            await render(<Demo />);

            await expect.element(page.getByRole('button', { name: 'Remove me' })).toHaveFocus();
            await expect.element(page.getByRole('button', { name: 'Remove me' })).not.toBeInTheDocument();
            await expect
                .poll(() => page.getByRole('dialog', { name: 'Dialog' }).element().contains(document.activeElement))
                .toBe(true);
        });

        it('moves focus to the next visible control when the focused control is removed', async () => {
            const Demo = () => {
                const [showRemoved, setShowRemoved] = useState(true);

                React.useEffect(() => {
                    const timer = window.setTimeout(() => setShowRemoved(false), 300);

                    return () => window.clearTimeout(timer);
                }, []);

                return (
                    <Modal opened onToggle={() => undefined} aria-label="Dialog">
                        <button type="button" hidden>
                            Hidden
                        </button>
                        {showRemoved && <button type="button">Remove me</button>}
                        <button type="button">Stay</button>
                    </Modal>
                );
            };

            await render(<Demo />);

            await page.getByRole('button', { name: 'Remove me' }).click();
            await expect.element(page.getByRole('button', { name: 'Remove me' })).toHaveFocus();
            await expect.element(page.getByRole('button', { name: 'Remove me' })).not.toBeInTheDocument();
            await expect.element(page.getByRole('button', { name: 'Stay' })).toHaveFocus();
        });

        it('uses aria-labelledby as the accessible name of the dialog', async () => {
            await render(
                <Modal opened onToggle={() => undefined} aria-labelledby="dialog-title">
                    <h2 id="dialog-title">Settings</h2>
                    Dialog body
                </Modal>,
            );

            await expect.element(page.getByRole('dialog', { name: 'Settings' })).toBeVisible();
        });
    });
});
