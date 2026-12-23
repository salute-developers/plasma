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
        await expect.element(page.getByText('Archive')).not.toHaveAttribute('href');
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
});
