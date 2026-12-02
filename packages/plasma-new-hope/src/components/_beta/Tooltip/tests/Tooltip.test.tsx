import React from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { Tooltip } from 'src/examples/components/_beta/Tooltip/Tooltip';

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
});
