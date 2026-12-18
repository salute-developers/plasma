import React, { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { Modal } from 'src/examples/components/_beta/Modal/Modal';
import { Popover } from 'src/examples/components/_beta/Popover/Popover';
import { OverlayProvider } from 'src/components/_beta/Overlay';

const ModalWithPopover = () => {
    const [opened, setOpened] = useState(true);

    return (
        <Modal opened={opened} onToggle={setOpened} aria-label="Dialog">
            Dialog body
            <Popover target={<button type="button">Menu</button>}>Menu content</Popover>
        </Modal>
    );
};

const clickOverlay = async () => {
    const overlay = page.getByText('Dialog body').element().closest('[data-overlay-mode]') as HTMLElement;

    await page.elementLocator(overlay).click({ position: { x: 5, y: 5 } });
};

describe('Modal', () => {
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
});
