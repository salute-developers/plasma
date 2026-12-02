import React from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';

import { Portal } from '../Portal';

describe('Portal', () => {
    it('moves its children between the supplied container and the local tree', async () => {
        const target = document.createElement('div');
        const portal = (disabled: boolean) => (
            <Portal container={target} disabled={disabled}>
                Message
            </Portal>
        );
        const { rerender } = await render(portal(false));

        expect(target.textContent).toBe('Message');

        await rerender(portal(true));

        expect(target.textContent).toBe('');
        await expect.element(page.getByText('Message')).toBeVisible();
    });
});
