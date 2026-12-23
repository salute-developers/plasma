import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { Tabs } from 'src/examples/components/Tabs/Tabs';
import { TabItem } from 'src/examples/components/Tabs/TabItem';

describe('Tabs', () => {
    it('routes activation to the chosen tab and skips disabled items', async () => {
        const onClick = vi.fn();
        await render(
            <Tabs>
                <TabItem onClick={onClick}>Available</TabItem>
                <TabItem disabled onClick={onClick}>
                    Locked
                </TabItem>
            </Tabs>,
        );

        await page.getByRole('tab', { name: 'Available' }).click();

        const locked = page.getByRole('tab', { name: 'Locked' });

        await expect.element(locked).toBeDisabled();

        await locked.click({ force: true });

        expect(onClick).toHaveBeenCalledTimes(1);
    });
});
