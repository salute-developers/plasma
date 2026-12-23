import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { Button } from 'src/examples/components/Button/Button';
import { ButtonGroup } from 'src/examples/components/ButtonGroup/ButtonGroup';

describe('ButtonGroup', () => {
    it('preserves keyboard focus and the submit action when orientation changes', async () => {
        const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
        const form = (orientation: 'horizontal' | 'vertical') => (
            <form onSubmit={onSubmit}>
                <ButtonGroup orientation={orientation}>
                    <Button type="button" text="Cancel" />
                    <Button type="submit" text="Save" />
                </ButtonGroup>
            </form>
        );
        const { rerender } = await render(form('horizontal'));

        await userEvent.tab();

        await expect.element(page.getByRole('button', { name: 'Cancel' })).toHaveFocus();

        await userEvent.tab();

        await rerender(form('vertical'));

        await expect.element(page.getByRole('button', { name: 'Save' })).toHaveFocus();

        await userEvent.keyboard('{Enter}');

        expect(onSubmit).toHaveBeenCalledTimes(1);
    });
});
