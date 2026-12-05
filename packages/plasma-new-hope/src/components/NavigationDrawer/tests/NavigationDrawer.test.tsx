import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { NavigationDrawer } from 'src/examples/components/NavigationDrawer/NavigationDrawer';

import { Overlay } from '../NavigationDrawer.styles';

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
});
