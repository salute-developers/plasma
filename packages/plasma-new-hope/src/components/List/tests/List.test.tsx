import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { List, ListItem } from 'src/examples/components/List/List';

describe('List', () => {
    it('blocks item actions when the entire list is disabled', async () => {
        const onClick = vi.fn();
        const list = (disabled: boolean) => (
            <List disabled={disabled}>
                <ListItem onClick={onClick}>Details</ListItem>
            </List>
        );
        const { rerender } = await render(list(false));
        const item = page.getByRole('listitem');

        await item.click();

        await rerender(list(true));

        await item.click({ force: true });

        expect(onClick).toHaveBeenCalledTimes(1);
    });
});
