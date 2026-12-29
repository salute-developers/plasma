import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { Popover } from 'src/examples/components/_beta/Popover/Popover';
import { OverlayProvider } from 'src/components/_beta/Overlay';

const renderPair = () => (
    <>
        <Popover outsideClick={false} target={<button type="button">First</button>}>
            First content
        </Popover>
        <Popover outsideClick={false} target={<button type="button">Second</button>}>
            Second content
        </Popover>
    </>
);

describe('Popover', () => {
    it('opens on target click and dismisses on Escape', async () => {
        const onToggle = vi.fn();
        await render(
            <Popover target={<button type="button">Options</button>} trigger="click" onToggle={onToggle}>
                Preferences
            </Popover>,
        );

        await page.getByRole('button', { name: 'Options' }).click();

        await expect.element(page.getByText('Preferences')).toBeVisible();

        await userEvent.keyboard('{Escape}');

        await expect.element(page.getByText('Preferences')).not.toBeInTheDocument();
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
            >
                Preferences
            </Popover>
        );
        const screen = await render(popover(true));

        await expect.element(page.getByText('Preferences')).toBeVisible();
        await userEvent.keyboard('{Escape}');

        expect(onToggle).toHaveBeenCalledExactlyOnceWith(false);
        await expect.element(page.getByText('Preferences')).toBeVisible();

        await screen.rerender(popover(false));

        await expect.element(page.getByText('Preferences')).not.toBeInTheDocument();
        expect(onToggle).toHaveBeenCalledTimes(1);
    });

    it('keeps several popovers open outside OverlayProvider', async () => {
        await render(renderPair());

        await page.getByRole('button', { name: 'First' }).click();
        await page.getByText('Second', { exact: true }).click();

        await expect.element(page.getByText('First content')).toBeVisible();
        await expect.element(page.getByText('Second content')).toBeVisible();
    });

    it('replaces an open popover with a newly opened one inside OverlayProvider', async () => {
        const onToggle = vi.fn();
        const onCloseRequest = vi.fn(() => false);

        await render(
            <OverlayProvider>
                <Popover
                    outsideClick={false}
                    target={<button type="button">First</button>}
                    onToggle={onToggle}
                    onCloseRequest={onCloseRequest}
                >
                    First content
                </Popover>
                <Popover outsideClick={false} target={<button type="button">Second</button>}>
                    Second content
                </Popover>
            </OverlayProvider>,
        );

        await page.getByRole('button', { name: 'First' }).click();
        await expect.element(page.getByText('First content')).toBeVisible();

        await page.getByText('Second', { exact: true }).click();

        await expect.element(page.getByText('Second content')).toBeVisible();
        await expect.element(page.getByText('First content')).not.toBeInTheDocument();
        expect(onCloseRequest).toHaveBeenCalledExactlyOnceWith('replace');
        expect(onToggle.mock.calls.map(([opened]) => opened)).toEqual([true, false]);
    });

    it('reports replace to a nested popover when another popover opens inside OverlayProvider', async () => {
        const onCloseRequest = vi.fn(() => false);

        await render(
            <OverlayProvider>
                <Popover defaultOpened outsideClick={false} target={<button type="button">Menu</button>}>
                    Menu content
                    <Popover
                        defaultOpened
                        outsideClick={false}
                        target={<button type="button">Submenu</button>}
                        onCloseRequest={onCloseRequest}
                    >
                        Submenu content
                    </Popover>
                </Popover>
                <Popover outsideClick={false} target={<button type="button">Other</button>}>
                    Other content
                </Popover>
            </OverlayProvider>,
        );

        await expect.element(page.getByText('Submenu content')).toBeVisible();

        await page.getByRole('button', { name: 'Other' }).click();

        await expect.element(page.getByText('Other content')).toBeVisible();
        await expect.element(page.getByText('Submenu content')).not.toBeInTheDocument();
        expect(onCloseRequest).toHaveBeenCalledExactlyOnceWith('replace');
    });

    it('rejects Escape close via onCloseRequest inside OverlayProvider', async () => {
        const onCloseRequest = vi.fn(() => false);
        const onToggle = vi.fn();

        await render(
            <OverlayProvider>
                <Popover
                    target={<button type="button">Options</button>}
                    onCloseRequest={onCloseRequest}
                    onToggle={onToggle}
                >
                    Preferences
                </Popover>
            </OverlayProvider>,
        );

        await page.getByRole('button', { name: 'Options' }).click();
        await expect.element(page.getByText('Preferences')).toBeVisible();

        await userEvent.keyboard('{Escape}');

        await expect.element(page.getByText('Preferences')).toBeVisible();
        expect(onCloseRequest).toHaveBeenCalledExactlyOnceWith('escape');
        expect(onToggle.mock.calls.map(([opened]) => opened)).toEqual([true]);
    });

    it('accepts Escape close inside OverlayProvider when onCloseRequest allows it', async () => {
        const onCloseRequest = vi.fn(() => true);
        const onToggle = vi.fn();

        await render(
            <OverlayProvider>
                <Popover
                    target={<button type="button">Options</button>}
                    onCloseRequest={onCloseRequest}
                    onToggle={onToggle}
                >
                    Preferences
                </Popover>
            </OverlayProvider>,
        );

        await page.getByRole('button', { name: 'Options' }).click();
        await expect.element(page.getByText('Preferences')).toBeVisible();

        await userEvent.keyboard('{Escape}');

        await expect.element(page.getByText('Preferences')).not.toBeInTheDocument();
        expect(onCloseRequest).toHaveBeenCalledExactlyOnceWith('escape');
        expect(onToggle.mock.calls.map(([opened]) => opened)).toEqual([true, false]);
    });

    it('uses the latest onCloseRequest after it changes inside OverlayProvider', async () => {
        const rejectClose = vi.fn(() => false);
        const allowClose = vi.fn(() => true);
        const Demo = () => {
            const [allow, setAllow] = React.useState(false);

            return (
                <OverlayProvider>
                    <Popover
                        defaultOpened
                        outsideClick={false}
                        target={<button type="button">Options</button>}
                        onCloseRequest={allow ? allowClose : rejectClose}
                    >
                        Preferences
                        <button type="button" onClick={() => setAllow(true)}>
                            Allow close
                        </button>
                    </Popover>
                </OverlayProvider>
            );
        };

        await render(<Demo />);
        await expect.element(page.getByText('Preferences')).toBeVisible();

        await userEvent.keyboard('{Escape}');

        await expect.element(page.getByText('Preferences')).toBeVisible();
        expect(rejectClose).toHaveBeenCalledExactlyOnceWith('escape');

        await page.getByRole('button', { name: 'Allow close' }).click();
        await userEvent.keyboard('{Escape}');

        await expect.element(page.getByText('Preferences')).not.toBeInTheDocument();
        expect(allowClose).toHaveBeenCalledExactlyOnceWith('escape');
    });

    it('keeps a nested popover open when the parent onCloseRequest changes', async () => {
        const Demo = () => {
            const [reject, setReject] = React.useState(false);

            return (
                <OverlayProvider>
                    <button type="button" onClick={() => setReject(true)}>
                        Reject parent close
                    </button>
                    <Popover
                        defaultOpened
                        outsideClick={false}
                        target={<button type="button">Menu</button>}
                        onCloseRequest={() => (reject ? false : undefined)}
                    >
                        Parent menu body
                        <Popover defaultOpened outsideClick={false} target={<button type="button">Submenu</button>}>
                            Child menu body
                        </Popover>
                    </Popover>
                </OverlayProvider>
            );
        };

        await render(<Demo />);
        await expect.element(page.getByText('Child menu body')).toBeVisible();

        await page.getByRole('button', { name: 'Reject parent close' }).click();

        await expect.element(page.getByText('Child menu body')).toBeVisible();
        await expect.element(page.getByText('Parent menu body')).toBeVisible();
    });

    it('keeps a nested popover chain open inside OverlayProvider', async () => {
        await render(
            <OverlayProvider>
                <Popover outsideClick={false} target={<button type="button">Menu</button>}>
                    <div>
                        Parent menu body
                        <Popover outsideClick={false} target={<button type="button">Submenu</button>}>
                            Child menu body
                        </Popover>
                    </div>
                </Popover>
            </OverlayProvider>,
        );

        await page.getByRole('button', { name: 'Menu' }).click();
        await expect.element(page.getByText('Parent menu body')).toBeVisible();

        await page.getByRole('button', { name: 'Submenu' }).click();

        await expect.element(page.getByText('Child menu body')).toBeVisible();
        await expect.element(page.getByText('Parent menu body')).toBeVisible();
    });

    it('closes the nested chain one layer per outside press inside OverlayProvider', async () => {
        await render(
            <OverlayProvider>
                <button type="button">Page</button>
                <Popover target={<button type="button">Menu</button>}>
                    <div>
                        Parent menu body
                        <Popover target={<button type="button">Submenu</button>}>Child menu body</Popover>
                    </div>
                </Popover>
            </OverlayProvider>,
        );

        await page.getByRole('button', { name: 'Menu' }).click();
        await page.getByRole('button', { name: 'Submenu' }).click();
        await expect.element(page.getByText('Child menu body')).toBeVisible();

        await page.getByText('Child menu body').click();
        await expect.element(page.getByText('Child menu body')).toBeVisible();

        await page.getByText('Parent menu body').click();

        await expect.element(page.getByText('Child menu body')).not.toBeInTheDocument();
        await expect.element(page.getByText('Parent menu body')).toBeVisible();

        await page.getByRole('button', { name: 'Submenu' }).click();
        await expect.element(page.getByText('Child menu body')).toBeVisible();

        await page.getByText('Page', { exact: true }).click();

        await expect.element(page.getByText('Child menu body')).not.toBeInTheDocument();
        await expect.element(page.getByText('Parent menu body')).toBeVisible();

        await page.getByText('Page', { exact: true }).click();

        await expect.element(page.getByText('Parent menu body')).not.toBeInTheDocument();
    });

    it.each([
        { mode: 'standalone', wrap: (node: React.ReactNode) => node },
        {
            mode: 'managed',
            wrap: (node: React.ReactNode) => <OverlayProvider>{node}</OverlayProvider>,
        },
    ])('returns focus to the target after Escape in $mode mode', async ({ wrap }) => {
        await render(
            wrap(
                <Popover target={<button type="button">Options</button>} trigger="click">
                    <button type="button">Action</button>
                </Popover>,
            ),
        );

        const target = page.getByRole('button', { name: 'Options' });

        await target.click();
        await expect.element(page.getByRole('button', { name: 'Action' })).toBeVisible();

        await userEvent.keyboard('{Escape}');

        await expect.element(page.getByRole('button', { name: 'Action' })).not.toBeInTheDocument();
        await expect.element(target).toHaveFocus();
    });

    it('does not steal focus when an outside press moves it to another control', async () => {
        await render(
            <OverlayProvider>
                <Popover target={<button type="button">Options</button>}>
                    <button type="button">Action</button>
                </Popover>
                <button type="button">Next</button>
            </OverlayProvider>,
        );

        await page.getByRole('button', { name: 'Options' }).click();
        await expect.element(page.getByRole('button', { name: 'Action' })).toBeVisible();

        await page.getByRole('button', { name: 'Next' }).click();

        await expect.element(page.getByRole('button', { name: 'Action' })).not.toBeInTheDocument();
        await expect.element(page.getByRole('button', { name: 'Next' })).toHaveFocus();
    });

    it('rejects outside close via onCloseRequest inside OverlayProvider', async () => {
        const onCloseRequest = vi.fn(() => false);
        const onToggle = vi.fn();

        await render(
            <OverlayProvider>
                <button type="button">Page</button>
                <Popover
                    target={<button type="button">Options</button>}
                    onCloseRequest={onCloseRequest}
                    onToggle={onToggle}
                >
                    Preferences
                </Popover>
            </OverlayProvider>,
        );

        await page.getByRole('button', { name: 'Options' }).click();
        await expect.element(page.getByText('Preferences')).toBeVisible();

        await page.getByText('Page', { exact: true }).click();

        await expect.element(page.getByText('Preferences')).toBeVisible();
        expect(onCloseRequest).toHaveBeenCalledExactlyOnceWith('outside');
        expect(onToggle.mock.calls.map(([opened]) => opened)).toEqual([true]);
    });

    it('stops closing on outside press after outsideClick becomes false', async () => {
        const Demo = () => {
            const [outsideClick, setOutsideClick] = React.useState(true);

            return (
                <OverlayProvider>
                    <button type="button">Page</button>
                    <Popover defaultOpened outsideClick={outsideClick} target={<button type="button">Options</button>}>
                        <button type="button" onClick={() => setOutsideClick(false)}>
                            Disable outside
                        </button>
                        Preferences
                    </Popover>
                </OverlayProvider>
            );
        };

        await render(<Demo />);
        await expect.element(page.getByText('Preferences')).toBeVisible();

        await page.getByRole('button', { name: 'Disable outside' }).click();
        await page.getByRole('button', { name: 'Page' }).click();

        await expect.element(page.getByText('Preferences')).toBeVisible();
    });

    it('starts closing on outside press after outsideClick becomes true', async () => {
        const Demo = () => {
            const [outsideClick, setOutsideClick] = React.useState(false);

            return (
                <OverlayProvider>
                    <button type="button">Page</button>
                    <Popover defaultOpened outsideClick={outsideClick} target={<button type="button">Options</button>}>
                        <button type="button" onClick={() => setOutsideClick(true)}>
                            Enable outside
                        </button>
                        Preferences
                    </Popover>
                </OverlayProvider>
            );
        };

        await render(<Demo />);
        await expect.element(page.getByText('Preferences')).toBeVisible();

        await page.getByRole('button', { name: 'Enable outside' }).click();
        await page.getByRole('button', { name: 'Page' }).click();

        await expect.element(page.getByText('Preferences')).not.toBeInTheDocument();
    });

    it('places a nested standalone popover into its own portal', async () => {
        await render(
            <>
                <div id="parent-portal" />
                <div id="child-portal" />
                <Popover
                    defaultOpened
                    portal="parent-portal"
                    outsideClick={false}
                    target={<button type="button">Menu</button>}
                >
                    <div>
                        Parent body
                        <Popover
                            defaultOpened
                            portal="child-portal"
                            outsideClick={false}
                            target={<button type="button">Submenu</button>}
                        >
                            Child body
                        </Popover>
                    </div>
                </Popover>
            </>,
        );

        await expect.element(page.getByText('Child body')).toBeVisible();

        expect(document.getElementById('child-portal')?.textContent).toContain('Child body');
        expect(document.getElementById('parent-portal')?.textContent).not.toContain('Child body');
    });

    it('keeps a nested standalone popover in the parent portal without its own portal', async () => {
        await render(
            <>
                <div id="parent-portal" />
                <Popover
                    defaultOpened
                    portal="parent-portal"
                    outsideClick={false}
                    target={<button type="button">Menu</button>}
                >
                    <div>
                        Parent body
                        <Popover defaultOpened outsideClick={false} target={<button type="button">Submenu</button>}>
                            Child body
                        </Popover>
                    </div>
                </Popover>
            </>,
        );

        await expect.element(page.getByText('Child body')).toBeVisible();

        expect(document.getElementById('parent-portal')?.textContent).toContain('Child body');
    });

    it('keeps a focus popover open after its target is replaced inside OverlayProvider', async () => {
        const Demo = () => {
            const [targetKey, setTargetKey] = React.useState('first');

            return (
                <OverlayProvider>
                    <Popover
                        defaultOpened
                        trigger="focus"
                        target={
                            <button key={targetKey} type="button">
                                Options
                            </button>
                        }
                    >
                        <button type="button" onClick={() => setTargetKey('second')}>
                            Replace target
                        </button>
                        Preferences
                    </Popover>
                </OverlayProvider>
            );
        };

        await render(<Demo />);
        await expect.element(page.getByText('Preferences')).toBeVisible();

        await page.getByRole('button', { name: 'Replace target' }).click();
        await page.getByRole('button', { name: 'Options' }).click();

        await expect.element(page.getByText('Preferences')).toBeVisible();
    });
});
