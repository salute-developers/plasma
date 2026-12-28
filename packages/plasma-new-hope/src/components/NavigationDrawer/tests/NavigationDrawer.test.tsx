import React, { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { NavigationDrawer } from 'src/examples/components/NavigationDrawer/NavigationDrawer';

import { Overlay } from '../NavigationDrawer.styles';
import { classes } from '../NavigationDrawer.tokens';

const linkSections = [{ items: [{ label: 'Docs', href: 'https://example.com/docs' }] }];

describe('NavigationDrawer', () => {
    it('ignores disabled menu items while allowing an enabled action', async () => {
        const onClick = vi.fn();
        await render(
            <NavigationDrawer
                opened
                mode="static"
                sections={[
                    {
                        items: [
                            { label: 'Inbox', onClick },
                            { label: 'Archive', disabled: true, onClick },
                        ],
                    },
                ]}
            />,
        );

        await page.getByText('Archive').click({ force: true });

        expect(onClick).not.toHaveBeenCalled();

        await page.getByText('Inbox').click();

        expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('keeps an enabled link destination and removes it from a disabled link', async () => {
        await render(
            <NavigationDrawer
                opened
                mode="static"
                sections={[
                    {
                        items: [
                            { label: 'Docs', href: 'https://example.com/docs' },
                            { label: 'Archive', href: 'https://example.com/archive', disabled: true },
                        ],
                    },
                ]}
            />,
        );

        await expect
            .element(page.getByRole('link', { name: 'Docs' }))
            .toHaveAttribute('href', 'https://example.com/docs');

        const archiveAnchor = page.getByText('Archive').element().closest('a');

        expect(archiveAnchor).toBeInstanceOf(HTMLAnchorElement);
        expect(archiveAnchor?.hasAttribute('href')).toBe(false);
    });

    it('requests hiding on an overlay click without activating a menu item', async () => {
        const onHide = vi.fn();
        const onClick = vi.fn();
        await render(
            <div style={{ width: 700, height: 400 }}>
                <NavigationDrawer
                    opened
                    mode="overlay"
                    onHide={onHide}
                    sections={[{ items: [{ label: 'Inbox', onClick }] }]}
                />
            </div>,
        );
        const overlay = document.querySelector<HTMLElement>(String(Overlay))!;

        await userEvent.click(overlay);

        expect(onHide).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ target: overlay }));
        expect(onClick).not.toHaveBeenCalled();
    });

    it('skips overlay content in Tab order and keeps the next page control reachable', async () => {
        const onContentClick = vi.fn();
        await render(
            <div style={{ width: 700, height: 400 }}>
                <NavigationDrawer opened mode="overlay" sections={linkSections}>
                    <button type="button" onClick={onContentClick}>
                        Page action
                    </button>
                </NavigationDrawer>
                <button type="button">After</button>
            </div>,
        );

        await userEvent.tab();
        await expect.element(page.getByRole('link', { name: 'Docs' })).toHaveFocus();
        await userEvent.tab();

        await expect.element(page.getByRole('button', { name: 'After' })).toHaveFocus();
        expect(onContentClick).not.toHaveBeenCalled();
    });

    it('keeps drawer content in Tab order and clickable', async () => {
        const onContentClick = vi.fn();
        await render(
            <div style={{ width: 700, height: 400 }}>
                <NavigationDrawer opened mode="drawer" sections={linkSections}>
                    <button type="button" onClick={onContentClick}>
                        Page action
                    </button>
                </NavigationDrawer>
            </div>,
        );

        await userEvent.tab();
        await expect.element(page.getByRole('link', { name: 'Docs' })).toHaveFocus();
        await userEvent.tab();
        await expect.element(page.getByRole('button', { name: 'Page action' })).toHaveFocus();
        await userEvent.keyboard('{Enter}');

        expect(onContentClick).toHaveBeenCalledTimes(1);
    });

    it('moves focus from content into the menu when the overlay opens', async () => {
        const NavigationDrawerOverlay = ({ opened }: { opened: boolean }) => (
            <div style={{ width: 700, height: 400 }}>
                <NavigationDrawer opened={opened} mode="overlay" sections={linkSections}>
                    <button type="button">Page action</button>
                </NavigationDrawer>
            </div>
        );
        const { rerender } = await render(<NavigationDrawerOverlay opened={false} />);

        await page.getByRole('button', { name: 'Page action' }).click();
        await expect.element(page.getByRole('button', { name: 'Page action' })).toHaveFocus();

        await rerender(<NavigationDrawerOverlay opened />);

        await expect.element(page.getByRole('link', { name: 'Docs' })).toHaveFocus();
    });

    it('requests hiding when Escape is pressed while the overlay is open', async () => {
        const onHide = vi.fn();
        await render(
            <div style={{ width: 700, height: 400 }}>
                <NavigationDrawer opened mode="overlay" onHide={onHide} sections={linkSections}>
                    <button type="button">Page action</button>
                </NavigationDrawer>
            </div>,
        );

        await userEvent.keyboard('{Escape}');

        expect(onHide).toHaveBeenCalledTimes(1);
    });

    it('does not request hiding on Escape in drawer mode', async () => {
        const onHide = vi.fn();
        await render(
            <div style={{ width: 700, height: 400 }}>
                <NavigationDrawer opened mode="drawer" onHide={onHide} sections={linkSections}>
                    <button type="button">Page action</button>
                </NavigationDrawer>
            </div>,
        );

        await userEvent.keyboard('{Escape}');

        expect(onHide).not.toHaveBeenCalled();
    });

    it('lets content receive interaction again after the overlay closes', async () => {
        const onContentClick = vi.fn();
        const NavigationDrawerOverlay = () => {
            const [opened, setOpened] = useState(true);

            return (
                <div style={{ width: 700, height: 400 }}>
                    <NavigationDrawer
                        opened={opened}
                        mode="overlay"
                        onHide={() => setOpened(false)}
                        sections={linkSections}
                    >
                        <button type="button" onClick={onContentClick}>
                            Page action
                        </button>
                    </NavigationDrawer>
                </div>
            );
        };

        await render(<NavigationDrawerOverlay />);
        const overlay = document.querySelector<HTMLElement>(String(Overlay))!;

        await userEvent.click(overlay);
        await page.getByRole('button', { name: 'Page action' }).click();

        expect(onContentClick).toHaveBeenCalledTimes(1);
    });

    it('keeps the overlay sidebar and backdrop aligned in an offset container', async () => {
        await render(
            <div style={{ marginLeft: 200, width: 700, height: 400 }}>
                <NavigationDrawer opened mode="overlay" sections={linkSections}>
                    <button type="button">Page action</button>
                </NavigationDrawer>
            </div>,
        );

        const sidebar = document.querySelector<HTMLElement>(`.${classes.navigationDrawerSidebarOverlay}`)!;
        const overlay = document.querySelector<HTMLElement>(String(Overlay))!;
        const root = sidebar.parentElement!;
        const sidebarBox = sidebar.getBoundingClientRect();
        const overlayBox = overlay.getBoundingClientRect();
        const rootBox = root.getBoundingClientRect();

        expect(sidebarBox.left).toBeCloseTo(rootBox.left);
        expect(overlayBox.left).toBeCloseTo(sidebarBox.right);
        expect(overlayBox.right).toBeCloseTo(rootBox.right);
    });

    it.each(['s', 'm'])('centers an icon larger than its container in the size %s item', async (size) => {
        await render(
            <NavigationDrawer
                size={size}
                sections={[
                    {
                        items: [
                            {
                                label: 'Inbox',
                                icon: <span data-testid="icon" style={{ display: 'block', width: 24, height: 24 }} />,
                            },
                        ],
                    },
                ]}
            />,
        );

        const icon = page.getByTestId('icon').element().getBoundingClientRect();
        const container = document
            .querySelector<HTMLElement>(`.${classes.navigationDrawerMenuItemIcon}`)!
            .getBoundingClientRect();
        const item = document
            .querySelector<HTMLElement>(`.${classes.navigationDrawerMenuItem}`)!
            .getBoundingClientRect();

        expect(icon.left + icon.width / 2).toBeCloseTo(container.left + container.width / 2);
        expect(icon.top + icon.height / 2).toBeCloseTo(item.top + item.height / 2);
    });
});
