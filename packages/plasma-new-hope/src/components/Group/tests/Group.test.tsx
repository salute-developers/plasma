import React from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { Group } from 'src/examples/components/Group/Group';

describe('Group', () => {
    it('exposes a named group and supports a custom toolbar role', async () => {
        const { rerender } = await render(
            <Group aria-label="Actions">
                <button type="button">Save</button>
            </Group>,
        );

        await expect
            .element(page.getByRole('group', { name: 'Actions' }).getByRole('button', { name: 'Save' }))
            .toBeVisible();

        await rerender(
            <Group role="toolbar" aria-label="Actions">
                <button type="button">Save</button>
            </Group>,
        );

        await expect.element(page.getByRole('toolbar', { name: 'Actions' }).getByRole('button')).toBeVisible();
        await expect.element(page.getByRole('group')).not.toBeInTheDocument();
    });
});
