import React from 'react';
import { hydrateRoot } from 'react-dom/client';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { Popover } from 'src/examples/components/_beta/Popover/Popover';
import { Modal } from 'src/examples/components/_beta/Modal/Modal';

import { DEFAULT_OVERLAY_HOST_Z_INDEX, OVERLAY_HOST_ID, OverlayProvider } from '../OverlayProvider';

const PageCover = () => (
    <div
        data-testid="page-cover"
        style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1,
        }}
    />
);

const isTopHit = (node: Element) => {
    const rect = node.getBoundingClientRect();
    const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);

    return Boolean(hit && (hit === node || node.contains(hit)));
};

describe('OverlayProvider', () => {
    it('hydrates its children and mounts the portal host', async () => {
        const container = document.createElement('div');
        container.innerHTML = '<span>Server content</span>';
        document.body.appendChild(container);

        const child = container.firstElementChild;
        const onRecoverableError = vi.fn();
        const root = hydrateRoot(
            container,
            <OverlayProvider>
                <span>Server content</span>
            </OverlayProvider>,
            { onRecoverableError },
        );

        try {
            await expect.poll(() => document.querySelector(`[id^="${OVERLAY_HOST_ID}-"]`)).not.toBeNull();
            expect(container.firstElementChild).toBe(child);
            expect(onRecoverableError).not.toHaveBeenCalled();
        } finally {
            root.unmount();
            container.remove();
        }
    });

    it('assigns default z-index to the portal host', async () => {
        await render(
            <OverlayProvider>
                <span>child</span>
            </OverlayProvider>,
        );

        const host = document.querySelector<HTMLElement>(`[id^="${OVERLAY_HOST_ID}-"]`);

        expect(host).not.toBeNull();
        expect(host?.style.zIndex).toBe(String(DEFAULT_OVERLAY_HOST_Z_INDEX));
    });

    it('applies custom zIndex to the portal host', async () => {
        await render(
            <OverlayProvider zIndex={42}>
                <span>child</span>
            </OverlayProvider>,
        );

        const host = document.querySelector<HTMLElement>(`[id^="${OVERLAY_HOST_ID}-"]`);

        expect(host?.style.zIndex).toBe('42');
    });

    it('keeps a managed popover above page content with a positive z-index', async () => {
        await render(
            <OverlayProvider>
                <Popover defaultOpened outsideClick={false} target={<button type="button">Options</button>}>
                    Preferences
                </Popover>
                <PageCover />
            </OverlayProvider>,
        );

        await expect.element(page.getByText('Preferences')).toBeVisible();

        const popover = page.getByText('Preferences').element();

        expect(isTopHit(popover)).toBe(true);
    });

    it('keeps a managed popover next to its target after the page is scrolled', async () => {
        await render(
            <OverlayProvider>
                <div style={{ height: 1600 }} />
                <Popover defaultOpened outsideClick={false} target={<button type="button">Options</button>}>
                    Preferences
                </Popover>
            </OverlayProvider>,
        );

        const target = page.getByRole('button', { name: 'Options' });

        await target.element().scrollIntoView();
        await expect.element(page.getByText('Preferences')).toBeVisible();

        const targetRect = target.element().getBoundingClientRect();
        const popoverRect = page.getByText('Preferences').element().getBoundingClientRect();
        const targetCenter = (targetRect.left + targetRect.right) / 2;
        const popoverCenter = (popoverRect.left + popoverRect.right) / 2;

        expect(popoverRect.top).toBeGreaterThanOrEqual(targetRect.bottom);
        expect(Math.abs(popoverCenter - targetCenter)).toBeLessThan(24);
    });

    it('keeps a managed modal above page content with a positive z-index', async () => {
        await render(
            <OverlayProvider>
                <Modal opened aria-label="Dialog">
                    Dialog body
                </Modal>
                <PageCover />
            </OverlayProvider>,
        );

        await expect.element(page.getByText('Dialog body')).toBeVisible();

        document.querySelector('[data-testid="page-cover"]')?.closest('[inert]')?.removeAttribute('inert');

        expect(isTopHit(page.getByText('Dialog body').element())).toBe(true);
    });
});
