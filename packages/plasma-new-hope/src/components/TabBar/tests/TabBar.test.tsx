import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { TabBar, TabBarItem } from 'src/examples/components/TabBar/TabBar';

describe('TabBar', () => {
    it('marks the current page and routes a click to its tab', async () => {
        const onClick = vi.fn();
        await render(
            <TabBar>
                <TabBarItem label="Home" selected />
                <TabBarItem label="Inbox" onClick={onClick} />
            </TabBar>,
        );

        await expect.element(page.getByRole('button', { name: 'Home' })).toHaveAttribute('aria-current', 'page');

        const inbox = page.getByRole('button', { name: 'Inbox' });

        await expect.element(inbox).not.toHaveAttribute('aria-current');

        await inbox.click();

        expect(onClick).toHaveBeenCalledTimes(1);
    });
});
