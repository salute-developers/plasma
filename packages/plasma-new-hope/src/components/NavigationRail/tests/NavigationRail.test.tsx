import React, { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { NavigationRail } from 'src/examples/components/NavigationRail/NavigationRail';

import { Overlay } from '../NavigationRail.styles';
import { classes } from '../NavigationRail.tokens';

const linkSections = [{ items: [{ label: 'Docs', href: 'https://example.com/docs' }] }];

describe('NavigationRail', () => {
    it('keeps an enabled link destination and removes it from a disabled link', async () => {
        await render(
            <NavigationRail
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

    it('skips overlay content in Tab order and keeps the next page control reachable', async () => {
        const onContentClick = vi.fn();
        await render(
            <div style={{ width: 700, height: 400 }}>
                <NavigationRail opened mode="overlay" sections={linkSections}>
                    <button type="button" onClick={onContentClick}>
                        Page action
                    </button>
                </NavigationRail>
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
                <NavigationRail opened mode="drawer" sections={linkSections}>
                    <button type="button" onClick={onContentClick}>
                        Page action
                    </button>
                </NavigationRail>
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
        const NavigationRailOverlay = ({ opened }: { opened: boolean }) => (
            <div style={{ width: 700, height: 400 }}>
                <NavigationRail opened={opened} mode="overlay" sections={linkSections}>
                    <button type="button">Page action</button>
                </NavigationRail>
            </div>
        );
        const { rerender } = await render(<NavigationRailOverlay opened={false} />);

        await page.getByRole('button', { name: 'Page action' }).click();
        await expect.element(page.getByRole('button', { name: 'Page action' })).toHaveFocus();

        await rerender(<NavigationRailOverlay opened />);

        await expect.element(page.getByRole('link', { name: 'Docs' })).toHaveFocus();
    });

    it('requests hiding when Escape is pressed while the overlay is open', async () => {
        const onHide = vi.fn();
        await render(
            <div style={{ width: 700, height: 400 }}>
                <NavigationRail opened mode="overlay" onHide={onHide} sections={linkSections}>
                    <button type="button">Page action</button>
                </NavigationRail>
            </div>,
        );

        await userEvent.keyboard('{Escape}');

        expect(onHide).toHaveBeenCalledTimes(1);
    });

    it('does not request hiding on Escape in drawer mode', async () => {
        const onHide = vi.fn();
        await render(
            <div style={{ width: 700, height: 400 }}>
                <NavigationRail opened mode="drawer" onHide={onHide} sections={linkSections}>
                    <button type="button">Page action</button>
                </NavigationRail>
            </div>,
        );

        await userEvent.keyboard('{Escape}');

        expect(onHide).not.toHaveBeenCalled();
    });

    it('lets content receive interaction again after the overlay closes', async () => {
        const onContentClick = vi.fn();
        const NavigationRailOverlay = () => {
            const [opened, setOpened] = useState(true);

            return (
                <div style={{ width: 700, height: 400 }}>
                    <NavigationRail
                        opened={opened}
                        mode="overlay"
                        onHide={() => setOpened(false)}
                        sections={linkSections}
                    >
                        <button type="button" onClick={onContentClick}>
                            Page action
                        </button>
                    </NavigationRail>
                </div>
            );
        };

        await render(<NavigationRailOverlay />);
        const overlay = document.querySelector<HTMLElement>(String(Overlay))!;

        await userEvent.click(overlay);
        await page.getByRole('button', { name: 'Page action' }).click();

        expect(onContentClick).toHaveBeenCalledTimes(1);
    });

    it('requests opening when the collapsed sidebar empty area is clicked', async () => {
        const onOpen = vi.fn();
        await render(
            <div style={{ width: 700, height: 400 }}>
                <NavigationRail
                    opened={false}
                    expandOnClick
                    onOpen={onOpen}
                    sections={[
                        {
                            label: 'Main',
                            items: [{ label: 'Docs', href: 'https://example.com/docs' }],
                        },
                    ]}
                >
                    <button type="button">Page action</button>
                </NavigationRail>
            </div>,
        );

        const sidebar = document.querySelector<HTMLElement>(`.${classes.navigationRailSidebar}`)!;

        await userEvent.click(sidebar, { position: { x: 4, y: 4 } });

        expect(onOpen).toHaveBeenCalledTimes(1);
    });

    it('requests opening when a collapsed menu item is clicked', async () => {
        const onOpen = vi.fn();
        await render(
            <div style={{ width: 700, height: 400 }}>
                <NavigationRail
                    opened={false}
                    expandOnClick
                    onOpen={onOpen}
                    sections={[{ items: [{ label: 'Docs', href: '#' }] }]}
                >
                    <button type="button">Page action</button>
                </NavigationRail>
            </div>,
        );

        await userEvent.click(document.querySelector<HTMLElement>(`.${classes.navigationRailMenuItem}`)!);

        expect(onOpen).toHaveBeenCalledTimes(1);
    });

    it('requests opening when a collapsed callback menu item is clicked', async () => {
        const onOpen = vi.fn();
        const onItemClick = vi.fn();
        await render(
            <div style={{ width: 700, height: 400 }}>
                <NavigationRail
                    opened={false}
                    expandOnClick
                    onOpen={onOpen}
                    sections={[{ items: [{ label: 'Docs', onClick: onItemClick }] }]}
                >
                    <button type="button">Page action</button>
                </NavigationRail>
            </div>,
        );

        await userEvent.click(document.querySelector<HTMLElement>(`.${classes.navigationRailMenuItem}`)!);

        expect(onItemClick).toHaveBeenCalledTimes(1);
        expect(onOpen).toHaveBeenCalledTimes(1);
    });

    it('requests opening when a header button is clicked', async () => {
        const onOpen = vi.fn();
        const onHeaderClick = vi.fn();
        await render(
            <div style={{ width: 700, height: 400 }}>
                <NavigationRail
                    opened={false}
                    expandOnClick
                    onOpen={onOpen}
                    header={
                        <button type="button" onClick={onHeaderClick}>
                            Menu action
                        </button>
                    }
                    sections={[{ items: [{ label: 'Docs', href: 'https://example.com/docs' }] }]}
                >
                    <button type="button">Page action</button>
                </NavigationRail>
            </div>,
        );

        await page.getByRole('button', { name: 'Menu action' }).click();

        expect(onHeaderClick).toHaveBeenCalledTimes(1);
        expect(onOpen).toHaveBeenCalledTimes(1);
    });

    it('requests opening when a collapsed section header is clicked', async () => {
        const onOpen = vi.fn();
        await render(
            <div style={{ width: 700, height: 400 }}>
                <NavigationRail
                    opened={false}
                    expandOnClick
                    onOpen={onOpen}
                    sections={[
                        {
                            label: 'Main',
                            items: [{ label: 'Docs', href: 'https://example.com/docs' }],
                        },
                    ]}
                >
                    <button type="button">Page action</button>
                </NavigationRail>
            </div>,
        );

        const header = document.querySelector<HTMLElement>(`.${classes.navigationRailSectionHeader}`)!;

        await userEvent.click(header);

        expect(onOpen).toHaveBeenCalledTimes(1);
    });

    it('does not request opening from the collapsed sidebar when expandOnClick is off', async () => {
        const onOpen = vi.fn();
        await render(
            <div style={{ width: 700, height: 400 }}>
                <NavigationRail
                    opened={false}
                    onOpen={onOpen}
                    sections={[{ items: [{ label: 'Docs', href: 'https://example.com/docs' }] }]}
                >
                    <button type="button">Page action</button>
                </NavigationRail>
            </div>,
        );

        const sidebar = document.querySelector<HTMLElement>(`.${classes.navigationRailSidebar}`)!;

        await userEvent.click(sidebar, { position: { x: 4, y: 4 } });

        expect(onOpen).not.toHaveBeenCalled();
    });

    it('keeps the overlay sidebar and backdrop aligned in an offset container', async () => {
        await render(
            <div style={{ marginLeft: 200, width: 700, height: 400 }}>
                <NavigationRail opened mode="overlay" sections={linkSections}>
                    <button type="button">Page action</button>
                </NavigationRail>
            </div>,
        );

        const sidebar = document.querySelector<HTMLElement>(`.${classes.navigationRailSidebarOverlay}`)!;
        const overlay = document.querySelector<HTMLElement>(String(Overlay))!;
        const root = sidebar.parentElement!;
        const sidebarBox = sidebar.getBoundingClientRect();
        const overlayBox = overlay.getBoundingClientRect();
        const rootBox = root.getBoundingClientRect();

        expect(sidebarBox.left).toBeCloseTo(rootBox.left);
        expect(overlayBox.left).toBeCloseTo(sidebarBox.right);
        expect(overlayBox.right).toBeCloseTo(rootBox.right);
    });

    it.each(['s', 'm', 'l'])('keeps icons in place when the size %s menu opens', async (size) => {
        const icon = <svg width="100%" height="100%" />;
        const sections = [
            {
                label: 'Main',
                items: [
                    { label: 'Docs', icon },
                    { label: 'Profile', contentLeft: icon },
                    { label: 'Inbox', icon, counter: 5, extraPlacement: 'end' as const },
                ],
            },
        ];
        const Rail = ({ opened }: { opened: boolean }) => (
            <div style={{ width: 700, height: 400 }}>
                <NavigationRail size={size} opened={opened} sections={sections} />
            </div>
        );
        const getIconPositions = () =>
            Array.from(document.querySelectorAll(`.${classes.navigationRailSidebar} svg`), (element) => {
                const { left, top } = element.getBoundingClientRect();

                return { left, top };
            });
        const { rerender } = await render(<Rail opened={false} />);
        const closedPositions = getIconPositions();

        await rerender(<Rail opened />);

        await expect.element(page.getByText('Docs')).toBeVisible();
        expect(closedPositions).toHaveLength(4);
        expect(getIconPositions()).toEqual(closedPositions);
    });
});
