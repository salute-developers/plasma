import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { BottomSheet } from 'src/examples/components/BottomSheet/BottomSheet';

import { StyledOverlay } from '../../Overlay/Overlay.styles';

describe('BottomSheet', () => {
    describe('onClose', () => {
        it('requests closure on Escape only while open', async () => {
            const onClose = vi.fn();
            const panel = (opened: boolean) => (
                <BottomSheet opened={opened} onClose={onClose} withTransition={false}>
                    Settings
                </BottomSheet>
            );
            const { rerender } = await render(panel(true));

            await expect.element(page.getByText('Settings')).toBeVisible();

            await userEvent.keyboard('{Escape}');

            expect(onClose).toHaveBeenCalledTimes(1);

            await rerender(panel(false));

            await userEvent.keyboard('{Escape}');

            expect(onClose).toHaveBeenCalledTimes(1);
        });
    });

    describe('onEscKeyDown', () => {
        it('calls only the Escape handler when Escape is pressed', async () => {
            const onClose = vi.fn();
            const onEscKeyDown = vi.fn();
            const onOverlayClick = vi.fn();
            await render(
                <BottomSheet
                    opened
                    withTransition={false}
                    onClose={onClose}
                    onEscKeyDown={onEscKeyDown}
                    onOverlayClick={onOverlayClick}
                >
                    Settings
                </BottomSheet>,
            );

            await expect.element(page.getByText('Settings')).toBeVisible();

            await userEvent.keyboard('{Escape}');

            expect(onEscKeyDown).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ key: 'Escape' }));
            expect(onOverlayClick).not.toHaveBeenCalled();
            expect(onClose).not.toHaveBeenCalled();
        });
    });

    describe('onOverlayClick', () => {
        it('calls only the overlay handler when the overlay is clicked', async () => {
            const onClose = vi.fn();
            const onEscKeyDown = vi.fn();
            const onOverlayClick = vi.fn();
            await render(
                <BottomSheet
                    opened
                    withTransition={false}
                    onClose={onClose}
                    onEscKeyDown={onEscKeyDown}
                    onOverlayClick={onOverlayClick}
                >
                    Settings
                </BottomSheet>,
            );

            await expect.element(page.getByText('Settings')).toBeVisible();

            const overlay = document.querySelector<HTMLElement>(String(StyledOverlay))!;

            await userEvent.click(overlay, { position: { x: 4, y: 4 } });

            expect(onOverlayClick).toHaveBeenCalledExactlyOnceWith(
                expect.objectContaining({ type: 'click', target: overlay }),
            );
            expect(onEscKeyDown).not.toHaveBeenCalled();
            expect(onClose).not.toHaveBeenCalled();
        });
    });
});
