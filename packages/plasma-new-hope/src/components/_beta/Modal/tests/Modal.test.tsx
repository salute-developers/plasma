import React, { useRef, useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { Modal } from 'src/examples/components/_beta/Modal/Modal';
import { Popover } from 'src/examples/components/_beta/Popover/Popover';
import { Tooltip } from 'src/examples/components/_beta/Tooltip/Tooltip';
import { showToast } from 'src/examples/components/_beta/Toast/Toast';
import { showNotification } from 'src/examples/components/_beta/Notification/Notification';
import { OverlayProvider } from 'src/components/_beta/Overlay';
import { toastClasses } from 'src/components/_beta/Toast';
import { clearToasts } from 'src/components/_beta/Toast/store/ToastStore';
import { clearNotifications } from 'src/components/_beta/Notification/store/NotificationStore';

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
    describe('backdrop', () => {
        it.each([
            { relation: 'nested', nested: true },
            { relation: 'independent', nested: false },
        ])('restores the previous backdrop after closing a $relation modal in Managed', async ({ nested }) => {
            const Demo = () => {
                const [secondOpened, setSecondOpened] = useState(false);
                const second = (
                    <Modal opened={secondOpened} onToggle={setSecondOpened} keepMounted aria-label="Second">
                        Second body
                        <button type="button">Second action</button>
                    </Modal>
                );

                return (
                    <>
                        <Modal opened aria-label="First">
                            <button type="button" onClick={() => setSecondOpened(true)}>
                                Open second
                            </button>
                            {nested && second}
                        </Modal>
                        {!nested && second}
                    </>
                );
            };

            await render(
                <OverlayProvider>
                    <Demo />
                </OverlayProvider>,
            );

            const firstDialog = page.getByRole('dialog', { name: 'First' });
            await expect.element(firstDialog).toBeVisible();
            const first = firstDialog.element().closest('[data-overlay-mode]')!;
            await expect.element(page.elementLocator(first)).toHaveAttribute('data-backdrop-active', 'true');

            await page.getByRole('button', { name: 'Open second' }).click();

            const secondDialog = page.getByRole('dialog', { name: 'Second' });
            await expect.element(secondDialog).toBeVisible();
            const second = secondDialog.element().closest('[data-overlay-mode]')!;
            await expect.element(page.elementLocator(first)).toHaveAttribute('data-backdrop-active', 'false');
            await expect.element(page.elementLocator(second)).toHaveAttribute('data-backdrop-active', 'true');
            await expect.element(page.getByRole('button', { name: 'Second action' })).toHaveFocus();

            await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
            await expect.element(secondDialog.getByRole('button', { name: 'Закрыть' })).toHaveFocus();
            await userEvent.keyboard('{Tab}');
            await expect.element(page.getByRole('button', { name: 'Second action' })).toHaveFocus();

            await userEvent.keyboard('{Escape}');

            await expect.element(page.elementLocator(first)).toHaveAttribute('data-backdrop-active', 'true');
            await expect.element(page.elementLocator(second)).toHaveAttribute('data-backdrop-active', 'false');
            await expect.element(page.elementLocator(second)).not.toBeVisible();
            await expect.element(firstDialog).toBeVisible();
            await expect.element(page.getByRole('button', { name: 'Open second' })).toHaveFocus();

            await page.getByRole('button', { name: 'Open second' }).click();

            await expect.element(secondDialog).toBeVisible();
            await expect.element(page.elementLocator(first)).toHaveAttribute('data-backdrop-active', 'false');
            await expect.element(page.elementLocator(second)).toHaveAttribute('data-backdrop-active', 'true');
            await expect.element(page.getByRole('button', { name: 'Second action' })).toHaveFocus();

            await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
            await expect.element(secondDialog.getByRole('button', { name: 'Закрыть' })).toHaveFocus();
            await userEvent.keyboard('{Tab}');
            await expect.element(page.getByRole('button', { name: 'Second action' })).toHaveFocus();
        });

        it('restores the previous backdrop when the top modal is unmounted in Managed', async () => {
            const Demo = () => {
                const [secondOpened, setSecondOpened] = useState(false);
                return (
                    <>
                        <Modal opened aria-label="First">
                            <button type="button" onClick={() => setSecondOpened(true)}>
                                Open second
                            </button>
                        </Modal>
                        <Modal opened={secondOpened} onToggle={setSecondOpened} aria-label="Second">
                            Second body
                        </Modal>
                    </>
                );
            };

            await render(
                <OverlayProvider>
                    <Demo />
                </OverlayProvider>,
            );

            const first = page.getByRole('dialog', { name: 'First' }).element().closest('[data-overlay-mode]')!;
            await page.getByRole('button', { name: 'Open second' }).click();

            await expect.element(page.elementLocator(first)).toHaveAttribute('data-backdrop-active', 'false');

            await userEvent.keyboard('{Escape}');

            await expect.element(page.getByRole('dialog', { name: 'Second' })).not.toBeInTheDocument();
            await expect.element(page.elementLocator(first)).toHaveAttribute('data-backdrop-active', 'true');
        });

        it('keeps each modal backdrop active in Standalone', async () => {
            await render(
                <Modal opened aria-label="First">
                    First body
                    <Modal opened aria-label="Second">
                        Second body
                    </Modal>
                </Modal>,
            );

            const first = page.getByText('First body').element().closest('[data-overlay-mode]')!;
            const second = page.getByText('Second body').element().closest('[data-overlay-mode]')!;

            await expect.element(page.elementLocator(first)).toHaveAttribute('data-backdrop-active', 'true');
            await expect.element(page.elementLocator(second)).toHaveAttribute('data-backdrop-active', 'true');
        });
    });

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

        it.each(
            modes.flatMap((mode) => [
                { ...mode, keepMounted: false, remove: false },
                { ...mode, keepMounted: true, remove: false },
                { ...mode, keepMounted: false, remove: true },
                { ...mode, keepMounted: true, remove: true },
            ]),
        )(
            'closes the child once in $mode mode when the parent closes (keepMounted=$keepMounted, unmount=$remove)',
            async ({ wrap, keepMounted, remove }) => {
                const onCloseRequest = vi.fn(() => false);
                const onToggle = vi.fn();
                const Demo = ({ opened }: { opened: boolean }) => {
                    const [childOpened, setChildOpened] = useState(false);

                    if (remove && !opened) {
                        return null;
                    }

                    return (
                        <Modal opened={opened} keepMounted={keepMounted} aria-label="Parent">
                            <button type="button" onClick={() => setChildOpened(true)}>
                                Open child
                            </button>
                            <Modal
                                opened={childOpened}
                                onCloseRequest={onCloseRequest}
                                onToggle={(value) => {
                                    onToggle(value);
                                    setChildOpened(value);
                                }}
                                aria-label="Child"
                            >
                                Child body
                            </Modal>
                        </Modal>
                    );
                };

                const result = await render(wrap(<Demo opened />));
                const openChild = page.getByRole('button', { name: 'Open child' });
                await openChild.click();
                await expect.element(page.getByText('Child body')).toBeVisible();

                await result.rerender(wrap(<Demo opened={false} />));
                await expect.element(page.getByText('Child body')).not.toBeInTheDocument();
                expect(onCloseRequest).toHaveBeenCalledExactlyOnceWith('owner-unmount');
                expect(onToggle).toHaveBeenCalledExactlyOnceWith(false);
                expect(onCloseRequest).toHaveBeenCalledBefore(onToggle);

                await result.rerender(wrap(<Demo opened />));
                await expect.element(openChild).toHaveFocus();
                await expect.element(page.getByText('Child body')).not.toBeInTheDocument();
            },
        );

        it.each(modes)('does not request owner-unmount when only the child closes in $mode mode', async ({ wrap }) => {
            const onCloseRequest = vi.fn();
            const onToggle = vi.fn();
            const Demo = ({ opened }: { opened: boolean }) => (
                <Modal opened aria-label="Parent">
                    <Modal opened={opened} onCloseRequest={onCloseRequest} onToggle={onToggle} aria-label="Child">
                        Child body
                    </Modal>
                </Modal>
            );

            const result = await render(wrap(<Demo opened />));
            await expect.element(page.getByText('Child body')).toBeVisible();
            await result.rerender(wrap(<Demo opened={false} />));
            await expect.element(page.getByText('Child body')).not.toBeInTheDocument();
            expect(onCloseRequest).not.toHaveBeenCalled();
            expect(onToggle).not.toHaveBeenCalled();
        });

        it.each(modes)('notifies each open descendant once in StrictMode in $mode mode', async ({ wrap }) => {
            const onChildClose = vi.fn();
            const onGrandchildClose = vi.fn();
            const onClosedChildClose = vi.fn();
            const Demo = ({ opened }: { opened: boolean }) => (
                <React.StrictMode>
                    <Modal opened={opened} keepMounted aria-label="Parent">
                        <Modal opened={false} onCloseRequest={onClosedChildClose} />
                        <Modal opened onCloseRequest={onChildClose} aria-label="Child">
                            <Modal opened onCloseRequest={onGrandchildClose} aria-label="Grandchild">
                                Grandchild body
                            </Modal>
                        </Modal>
                    </Modal>
                </React.StrictMode>
            );

            const result = await render(wrap(<Demo opened />));
            await expect.element(page.getByText('Grandchild body')).toBeVisible();
            expect(onChildClose).not.toHaveBeenCalled();
            expect(onGrandchildClose).not.toHaveBeenCalled();

            await result.rerender(wrap(<Demo opened={false} />));
            await expect.element(page.getByText('Grandchild body')).not.toBeInTheDocument();
            expect(onChildClose).toHaveBeenCalledExactlyOnceWith('owner-unmount');
            expect(onGrandchildClose).toHaveBeenCalledExactlyOnceWith('owner-unmount');
            expect(onClosedChildClose).not.toHaveBeenCalled();
        });

        it('unmounts nested standalone modals and preserves parent inputs when a keepMounted parent closes', async () => {
            const previousOverflow = document.body.style.overflow;
            const onChildCloseRequest = vi.fn();
            const Demo = () => {
                const [parentOpened, setParentOpened] = useState(false);
                const [childOpened, setChildOpened] = useState(false);

                return (
                    <>
                        <button type="button" onClick={() => setParentOpened(true)}>
                            Open parent
                        </button>
                        <button type="button">Background</button>
                        <Modal opened={parentOpened} onToggle={setParentOpened} keepMounted aria-label="Parent">
                            <input aria-label="Parent draft" />
                            <button type="button" onClick={() => setChildOpened(true)}>
                                Open child
                            </button>
                            <Modal
                                opened={childOpened}
                                keepMounted
                                onToggle={setChildOpened}
                                onCloseRequest={onChildCloseRequest}
                                aria-label="Child"
                            >
                                <input aria-label="Child draft" />
                                <button type="button" onClick={() => setParentOpened(false)}>
                                    Close parent
                                </button>
                            </Modal>
                        </Modal>
                    </>
                );
            };

            await render(<Demo />);

            const openParent = page.getByRole('button', { name: 'Open parent' });
            await openParent.click();
            const parentDraft = page.getByRole('textbox', { name: 'Parent draft' });
            await parentDraft.fill('Parent draft');
            const parentInput = parentDraft.element();
            await page.getByRole('button', { name: 'Open child' }).click();
            const childDraft = page.getByRole('textbox', { name: 'Child draft' });
            await childDraft.fill('Child draft');
            const child = page.getByRole('dialog', { name: 'Child' }).element();
            await expect.poll(() => document.body.style.overflow).toBe('hidden');
            expectInert('Background');
            expectInert('Open child');

            await page.getByRole('button', { name: 'Close parent' }).click();

            await expect.poll(() => child.isConnected).toBe(false);
            await expect.element(page.elementLocator(parentInput)).toBeInTheDocument();
            await expect.element(page.elementLocator(parentInput)).not.toBeVisible();
            await expect.poll(() => document.body.style.overflow).toBe(previousOverflow);
            expectNotInert('Background');
            const background = page.getByRole('button', { name: 'Background' });
            await background.click();
            await expect.element(background).toHaveFocus();
            await userEvent.keyboard('{Escape}');
            expect(onChildCloseRequest).toHaveBeenCalledExactlyOnceWith('owner-unmount');

            await openParent.click();

            await expect.element(parentDraft).toHaveFocus();
            await expect.element(parentDraft).toHaveValue('Parent draft');
            await expect.element(childDraft).not.toBeInTheDocument();
            await expect.poll(() => document.body.style.overflow).toBe('hidden');
            expectInert('Background');

            await page.getByRole('button', { name: 'Open child' }).click();
            await expect.element(childDraft).toHaveFocus();
            await expect.element(childDraft).toHaveValue('');
            expectInert('Open child');
        });

        it.each(modes)(
            'preserves popover and tooltip targets but unmounts floating content in $mode mode',
            async ({ wrap }) => {
                const Demo = ({ opened }: { opened: boolean }) => (
                    <Modal opened={opened} keepMounted aria-label="Dialog">
                        Dialog body
                        <Popover defaultOpened outsideClick={false} target={<input aria-label="Menu" />}>
                            Menu content
                        </Popover>
                        <Tooltip trigger="click" target={<input aria-label="Help" />}>
                            Hint content
                        </Tooltip>
                    </Modal>
                );

                const result = await render(wrap(<Demo opened />));
                const menu = page.getByRole('textbox', { name: 'Menu' });
                const help = page.getByRole('textbox', { name: 'Help' });
                await expect.element(page.getByText('Menu content')).toBeVisible();
                await menu.fill('Menu draft');
                await help.fill('Help draft');
                await help.click();
                await expect.element(page.getByText('Hint content')).toBeVisible();

                await result.rerender(wrap(<Demo opened={false} />));

                await expect.element(page.getByText('Dialog body')).toBeInTheDocument();
                await expect.element(page.getByText('Dialog body')).not.toBeVisible();
                await expect.element(page.getByText('Menu content')).not.toBeInTheDocument();
                await expect.element(page.getByText('Hint content')).not.toBeInTheDocument();

                await result.rerender(wrap(<Demo opened />));

                await expect.element(menu).toHaveValue('Menu draft');
                await expect.element(help).toHaveValue('Help draft');
                await expect.element(page.getByText('Menu content')).toBeVisible();
                await expect.element(page.getByText('Hint content')).not.toBeInTheDocument();
                await help.click();
                await expect.element(page.getByText('Hint content')).toBeVisible();
            },
        );

        it.each(modes)('reactivates a tooltip on initial focus when reopening in $mode mode', async ({ wrap }) => {
            const Demo = () => {
                const [opened, setOpened] = useState(false);
                return (
                    <>
                        <button type="button" onClick={() => setOpened(true)}>
                            Open
                        </button>
                        <Modal opened={opened} keepMounted onToggle={setOpened} aria-label="Dialog">
                            <Tooltip trigger="focus" target={<input aria-label="Help" />}>
                                Hint content
                            </Tooltip>
                        </Modal>
                    </>
                );
            };

            await render(wrap(<Demo />));
            const open = page.getByRole('button', { name: 'Open' });
            const help = page.getByRole('textbox', { name: 'Help' });
            await open.click();
            await expect.element(help).toHaveFocus();
            await expect.element(page.getByText('Hint content')).toBeVisible();
            await help.fill('Draft');

            await page.getByRole('button', { name: 'Закрыть' }).click();
            await expect.element(page.getByText('Hint content')).not.toBeInTheDocument();

            await open.click();
            await expect.element(help).toHaveFocus();
            await expect.element(help).toHaveValue('Draft');
            await expect.element(page.getByText('Hint content')).toBeVisible();
        });

        it.each(modes)(
            'resets a manually opened popover without replacing its target in $mode mode',
            async ({ wrap }) => {
                const Demo = ({ opened }: { opened: boolean }) => (
                    <Modal opened={opened} keepMounted aria-label="Dialog">
                        <Popover target={<input aria-label="Menu" />}>Menu content</Popover>
                    </Modal>
                );

                const result = await render(wrap(<Demo opened />));
                const menu = page.getByRole('textbox', { name: 'Menu' });
                await menu.fill('Draft');
                const target = menu.element();
                await menu.click();
                await expect.element(page.getByText('Menu content')).toBeVisible();

                await result.rerender(wrap(<Demo opened={false} />));
                expect(target.isConnected).toBe(true);
                await expect.element(page.getByText('Menu content')).not.toBeInTheDocument();

                await result.rerender(wrap(<Demo opened />));
                await expect.element(menu).toHaveValue('Draft');
                await expect.element(page.getByText('Menu content')).not.toBeInTheDocument();
                await menu.click();
                await expect.element(page.getByText('Menu content')).toBeVisible();
            },
        );

        it.each(modes)('suspends a controlled popover while the owner is hidden in $mode mode', async ({ wrap }) => {
            const onToggle = vi.fn();
            const Demo = ({ opened }: { opened: boolean }) => (
                <Modal opened={opened} keepMounted aria-label="Dialog">
                    <Popover opened onToggle={onToggle} target={<button type="button">Menu</button>}>
                        Menu content
                    </Popover>
                </Modal>
            );

            const result = await render(wrap(<Demo opened />));
            await expect.element(page.getByText('Menu content')).toBeVisible();

            await result.rerender(wrap(<Demo opened={false} />));
            await expect.element(page.getByText('Menu content')).not.toBeInTheDocument();
            await userEvent.keyboard('{Escape}');
            expect(onToggle).not.toHaveBeenCalled();

            await result.rerender(wrap(<Demo opened />));
            await expect.element(page.getByText('Menu content')).toBeVisible();
            await userEvent.keyboard('{Escape}');
            expect(onToggle).toHaveBeenCalledExactlyOnceWith(false);
        });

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

            await expect.element(page.getByRole('textbox', { name: 'Draft' })).toHaveFocus();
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

            await expect.element(page.getByRole('textbox', { name: 'Draft' })).toHaveFocus();
            await expect.poll(() => document.body.style.overflow).toBe('hidden');
            expectInert('Background');
        });
    });

    describe('close button', () => {
        it.each(
            modes.flatMap((mode) => [
                { ...mode, appearance: 'closeInner' as const, position: 'inner', align: 'topAbsolute' },
                { ...mode, appearance: 'closeOuter' as const, position: 'outer', align: 'top' },
            ]),
        )(
            'applies close button defaults for $appearance in $mode mode',
            async ({ wrap, appearance, position, align }) => {
                await render(
                    wrap(
                        <Modal opened appearance={appearance} aria-label="Dialog">
                            Dialog body
                        </Modal>,
                    ),
                );

                await expect
                    .element(page.getByRole('dialog', { name: 'Dialog' }))
                    .toHaveAttribute('data-close-position', position);
                const close = page.getByRole('button', { name: 'Закрыть' });
                await expect.element(close).toHaveAttribute('data-placement', 'after');
                await expect.element(close).toHaveAttribute('data-align', align);
            },
        );

        it.each(['closeInner', 'closeOuter'] as const)(
            'places the close button before the content and centers it for %s',
            async (appearance) => {
                await render(
                    <Modal opened appearance={appearance} closePlacement="before" closeAlign="center">
                        <button type="button">Continue</button>
                    </Modal>,
                );

                const close = page.getByRole('button', { name: 'Закрыть' });
                await expect.element(close).toHaveFocus();
                await expect.element(close).toHaveAttribute('data-placement', 'before');
                await expect.element(close).toHaveAttribute('data-align', 'center');
                await userEvent.keyboard('{Tab}');
                await expect.element(page.getByRole('button', { name: 'Continue' })).toHaveFocus();
            },
        );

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
            const contentRef = React.createRef<HTMLDivElement>();

            await render(
                <OverlayProvider>
                    <Modal ref={contentRef} opened onToggle={() => undefined} aria-label="Dialog">
                        <div style={{ height: '200vh' }}>Tall body</div>
                        <Popover defaultOpened outsideClick={false} target={<button type="button">Menu</button>}>
                            Menu content
                        </Popover>
                    </Modal>
                </OverlayProvider>,
            );

            const dialog = page.getByRole('dialog', { name: 'Dialog' }).element() as HTMLElement;
            const scroller = contentRef.current!;

            scroller.scrollTop = scroller.scrollHeight;

            await expect.element(page.getByRole('button', { name: 'Menu' })).toBeVisible();
            await expect.element(page.getByText('Menu content')).toBeVisible();

            expect(scroller.scrollHeight).toBeGreaterThan(scroller.clientHeight);
            expect(scroller.scrollTop).toBeGreaterThan(0);
            expect(dialog.contains(page.getByText('Menu content').element())).toBe(true);
            expect(scroller.contains(page.getByText('Menu content').element())).toBe(false);

            await expect
                .poll(() => {
                    const dialogRect = dialog.getBoundingClientRect();
                    const menuRect = page.getByText('Menu content').element().getBoundingClientRect();
                    return menuRect.bottom > dialogRect.bottom || menuRect.top < dialogRect.top;
                })
                .toBe(true);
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
            afterEach(clearNotifications);

            const getToast = async (text: string) => {
                const message = page.getByText(text);
                await expect.element(message).toBeInTheDocument();

                return page.elementLocator(message.element().closest(`.${toastClasses.root}`)!);
            };

            it('keeps toast and notification outside inert and aria-hidden while a modal is open', async () => {
                await render(
                    wrap(
                        <>
                            <button type="button">Background</button>
                            <Modal opened onToggle={() => undefined} aria-label="Dialog">
                                Dialog body
                            </Modal>
                        </>,
                    ),
                );

                await expect.element(page.getByText('Dialog body')).toBeVisible();
                showToast('Saved');
                showNotification('Connection lost', { role: 'alert' });
                await expect.element(page.getByRole('alert')).toHaveTextContent('Connection lost');

                const message = page.getByText('Saved');
                await expect.element(message).toBeInTheDocument();
                const toast = message.element().closest(`.${toastClasses.root}`) as HTMLElement;
                expect(toast.dataset.overlayMode).toBe(mode);
                expectInert('Background');
                expectNotInert('Saved');
                expectNotInert('Connection lost');
                expectNotAriaHidden('Saved');
                expectNotAriaHidden('Connection lost');
                const close = page.elementLocator(toast).getByRole('button', { name: 'Закрыть', exact: true });
                await expect.element(close).toBeVisible();
                close.element().focus();
                await expect.element(close).toHaveFocus();
                await close.click();
                await expect.element(page.getByText('Saved')).not.toBeInTheDocument();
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

                const toast = await getToast('Saved');
                const close = toast.getByRole('button', { name: 'Закрыть', exact: true });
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

        it.each(modes)('leaves prevented Escape to local content in $mode mode', async ({ wrap }) => {
            const onToggle = vi.fn();
            const onCloseRequest = vi.fn();

            await render(
                wrap(
                    <Modal opened onToggle={onToggle} onCloseRequest={onCloseRequest} aria-label="Dialog">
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
                    </Modal>,
                ),
            );

            await expect.element(page.getByRole('button', { name: 'Inner' })).toHaveFocus();
            await userEvent.keyboard('{Escape}');

            await expect.element(page.getByRole('dialog', { name: 'Dialog' })).toBeVisible();
            expect(onCloseRequest).not.toHaveBeenCalled();
            expect(onToggle).not.toHaveBeenCalled();
        });
    });

    describe('focus', () => {
        it('keeps the focus outline inside the scrollable area when tabbing to the last button', async () => {
            const contentRef = React.createRef<HTMLDivElement>();
            const outlineWidth = 3;

            await render(
                <Modal ref={contentRef} opened appearance="closeNone" aria-label="Dialog">
                    <button type="button">First</button>
                    <div style={{ height: '200vh' }} />
                    <button
                        type="button"
                        style={{ display: 'block', width: '100%', outline: `${outlineWidth}px solid` }}
                    >
                        Last
                    </button>
                </Modal>,
            );

            await expect.element(page.getByRole('button', { name: 'First' })).toHaveFocus();
            await userEvent.keyboard('{Tab}');

            const last = page.getByRole('button', { name: 'Last' });
            await expect.element(last).toHaveFocus();
            const content = contentRef.current!.getBoundingClientRect();
            const button = last.element().getBoundingClientRect();

            expect(button.left - content.left).toBeGreaterThanOrEqual(outlineWidth);
            expect(content.right - button.right).toBeGreaterThanOrEqual(outlineWidth);
            expect(content.bottom - button.bottom).toBeGreaterThanOrEqual(outlineWidth);
        });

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
            const Demo = ({ showFirst }: { showFirst: boolean }) => (
                <Modal opened onToggle={() => undefined} aria-label="Dialog">
                    {showFirst && <button type="button">Remove me</button>}
                    <button type="button">Stay</button>
                </Modal>
            );

            const result = await render(<Demo showFirst />);

            await expect.element(page.getByRole('button', { name: 'Remove me' })).toHaveFocus();

            await result.rerender(<Demo showFirst={false} />);

            await expect.element(page.getByRole('button', { name: 'Remove me' })).not.toBeInTheDocument();
            await expect
                .poll(() => page.getByRole('dialog', { name: 'Dialog' }).element().contains(document.activeElement))
                .toBe(true);
        });

        it('moves focus to the next visible control when the focused control is removed', async () => {
            const Demo = ({ showRemoved }: { showRemoved: boolean }) => (
                <Modal opened onToggle={() => undefined} aria-label="Dialog">
                    <button type="button" hidden>
                        Hidden
                    </button>
                    {showRemoved && <button type="button">Remove me</button>}
                    <button type="button">Stay</button>
                </Modal>
            );

            const result = await render(<Demo showRemoved />);

            await expect.element(page.getByRole('button', { name: 'Remove me' })).toHaveFocus();

            await result.rerender(<Demo showRemoved={false} />);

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
