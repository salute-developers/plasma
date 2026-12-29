import React from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { Tooltip } from 'src/examples/components/_beta/Tooltip/Tooltip';
import { Popover } from 'src/examples/components/_beta/Popover/Popover';
import { OverlayProvider } from 'src/components/_beta/Overlay';

describe('Tooltip', () => {
    it('associates the displayed hint with its keyboard-focused target', async () => {
        await render(
            <Tooltip target={<button type="button">Help</button>} trigger="focus">
                Shortcut details
            </Tooltip>,
        );

        await userEvent.tab();

        const target = page.getByRole('button', { name: 'Help' });

        await expect.element(target).toHaveAccessibleDescription('Shortcut details');

        await userEvent.keyboard('{Escape}');

        await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
    });

    // Наведение удерживает первую подсказку, а фокус открывает вторую без клика снаружи.
    const renderHoverAndFocus = () => (
        <>
            <Tooltip trigger="focus" target={<button type="button">Focus</button>}>
                Focus hint
            </Tooltip>
            <Tooltip trigger="hover" target={<button type="button">Hover</button>}>
                Hover hint
            </Tooltip>
        </>
    );

    it('keeps several tooltips open outside OverlayProvider', async () => {
        await render(renderHoverAndFocus());

        await userEvent.hover(page.getByRole('button', { name: 'Hover' }));
        await expect.element(page.getByText('Hover hint')).toBeVisible();

        await userEvent.tab();

        await expect.element(page.getByText('Focus hint')).toBeVisible();
        await expect.element(page.getByText('Hover hint')).toBeVisible();
    });

    it('replaces an open tooltip inside OverlayProvider', async () => {
        await render(<OverlayProvider>{renderHoverAndFocus()}</OverlayProvider>);

        await userEvent.hover(page.getByRole('button', { name: 'Hover' }));
        await expect.element(page.getByText('Hover hint')).toBeVisible();

        await userEvent.tab();

        await expect.element(page.getByText('Focus hint')).toBeVisible();
        await expect.element(page.getByText('Hover hint')).not.toBeInTheDocument();
    });

    it('keeps its zIndex prop outside OverlayProvider', async () => {
        await render(
            <Tooltip trigger="click" zIndex={1234} target={<button type="button">Help</button>}>
                Shortcut details
            </Tooltip>,
        );

        await page.getByRole('button', { name: 'Help' }).click();

        const root = page.getByText('Shortcut details').element().closest<HTMLElement>('[data-overlay-mode]');

        expect(root?.style.zIndex).toBe('1234');
    });

    it('stacks a later layer above an earlier one by DOM order inside OverlayProvider', async () => {
        await render(
            <OverlayProvider>
                <Popover defaultOpened zIndex={5000} outsideClick={false} target={<button type="button">Menu</button>}>
                    Menu content
                </Popover>
                <Tooltip trigger="hover" zIndex={1} target={<button type="button">Hover</button>}>
                    Hover hint
                </Tooltip>
            </OverlayProvider>,
        );

        await expect.element(page.getByText('Menu content')).toBeVisible();
        await userEvent.hover(page.getByText('Hover', { exact: true }));
        await expect.element(page.getByText('Hover hint')).toBeVisible();

        const popoverRoot = page.getByText('Menu content').element().closest<HTMLElement>('[data-overlay-mode]');
        const tooltipRoot = page.getByText('Hover hint').element().closest<HTMLElement>('[data-overlay-mode]');

        expect(popoverRoot?.style.zIndex).toBe('');
        expect(tooltipRoot?.style.zIndex).toBe('');
        const roots = Array.from(document.querySelectorAll('[data-overlay-mode]'));

        expect(roots.indexOf(tooltipRoot!)).toBeGreaterThan(roots.indexOf(popoverRoot!));
    });

    it('does not close a popover when a tooltip opens inside OverlayProvider', async () => {
        await render(
            <OverlayProvider>
                <Tooltip trigger="hover" target={<button type="button">Hover</button>}>
                    Hover hint
                </Tooltip>
                <Popover defaultOpened outsideClick={false} target={<button type="button">Menu</button>}>
                    Menu content
                </Popover>
            </OverlayProvider>,
        );

        await expect.element(page.getByText('Menu content')).toBeVisible();

        await userEvent.hover(page.getByText('Hover', { exact: true }));

        await expect.element(page.getByText('Hover hint')).toBeVisible();
        await expect.element(page.getByText('Menu content')).toBeVisible();
    });

    it('closes a click tooltip first and then a popover on outside press inside OverlayProvider', async () => {
        await render(
            <OverlayProvider>
                <button type="button">Page</button>
                <Popover target={<button type="button">Menu</button>}>
                    Menu content
                    <Tooltip trigger="click" target={<button type="button">Help</button>}>
                        Click hint
                    </Tooltip>
                </Popover>
            </OverlayProvider>,
        );

        await page.getByRole('button', { name: 'Menu' }).click();
        await page.getByRole('button', { name: 'Help' }).click();
        await expect.element(page.getByText('Click hint')).toBeVisible();
        await expect.element(page.getByText('Menu content')).toBeVisible();

        await page.getByText('Page', { exact: true }).click();

        await expect.element(page.getByText('Click hint')).not.toBeInTheDocument();
        await expect.element(page.getByText('Menu content')).toBeVisible();

        await page.getByText('Page', { exact: true }).click();

        await expect.element(page.getByText('Menu content')).not.toBeInTheDocument();
    });

    it('skips a hover tooltip when routing outside press inside OverlayProvider', async () => {
        await render(
            <OverlayProvider>
                <button type="button">Page</button>
                <Popover defaultOpened target={<button type="button">Menu</button>}>
                    Menu content
                </Popover>
                <Tooltip trigger="hover" target={<button type="button">Hover</button>}>
                    Hover hint
                </Tooltip>
            </OverlayProvider>,
        );

        await userEvent.hover(page.getByText('Hover', { exact: true }));
        await expect.element(page.getByText('Hover hint')).toBeVisible();

        await page.getByText('Page', { exact: true }).click();

        await expect.element(page.getByText('Menu content')).not.toBeInTheDocument();
    });

    it('closes only the top layer on Escape inside OverlayProvider', async () => {
        await render(
            <OverlayProvider>
                <Popover defaultOpened outsideClick={false} target={<button type="button">Menu</button>}>
                    Menu content
                </Popover>
                <Tooltip trigger="hover" target={<button type="button">Hover</button>}>
                    Hover hint
                </Tooltip>
            </OverlayProvider>,
        );

        await expect.element(page.getByText('Menu content')).toBeVisible();
        await userEvent.hover(page.getByText('Hover', { exact: true }));
        await expect.element(page.getByText('Hover hint')).toBeVisible();

        await userEvent.keyboard('{Escape}');

        await expect.element(page.getByText('Hover hint')).not.toBeInTheDocument();
        await expect.element(page.getByText('Menu content')).toBeVisible();

        await userEvent.keyboard('{Escape}');

        await expect.element(page.getByText('Menu content')).not.toBeInTheDocument();
    });

    it('does not take focus when shown from the keyboard target', async () => {
        await render(
            <>
                <Tooltip target={<button type="button">Help</button>} trigger="focus">
                    Shortcut details
                </Tooltip>
                <button type="button">After</button>
            </>,
        );

        await userEvent.tab();

        await expect.element(page.getByRole('button', { name: 'Help' })).toHaveFocus();
        await expect.element(page.getByRole('tooltip')).toBeVisible();
    });

    it('keeps a hover tooltip open on outside press', async () => {
        await render(
            <OverlayProvider>
                <button type="button">Page</button>
                <Tooltip trigger="hover" target={<button type="button">Hover</button>}>
                    Hover hint
                </Tooltip>
            </OverlayProvider>,
        );

        await userEvent.hover(page.getByRole('button', { name: 'Hover' }));
        await expect.element(page.getByText('Hover hint')).toBeVisible();

        await page.getByText('Page', { exact: true }).click();

        await expect.element(page.getByText('Hover hint')).toBeVisible();
    });

    it('places a nested standalone tooltip into its own portal', async () => {
        await render(
            <>
                <div id="parent-portal" />
                <div id="tip-portal" />
                <Popover
                    defaultOpened
                    portal="parent-portal"
                    outsideClick={false}
                    target={<button type="button">Menu</button>}
                >
                    <Tooltip portal="tip-portal" trigger="click" target={<button type="button">Help</button>}>
                        Nested hint
                    </Tooltip>
                </Popover>
            </>,
        );

        await page.getByRole('button', { name: 'Help' }).click();
        await expect.element(page.getByText('Nested hint')).toBeVisible();

        expect(document.getElementById('tip-portal')?.textContent).toContain('Nested hint');
        expect(document.getElementById('parent-portal')?.textContent).not.toContain('Nested hint');
    });
});
