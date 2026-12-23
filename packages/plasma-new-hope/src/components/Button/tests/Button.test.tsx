import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { Button } from 'src/examples/components/Button/Button';

describe('Button', () => {
    it('submits the enclosing form only while enabled', async () => {
        const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
        const form = (disabled: boolean) => (
            <form onSubmit={onSubmit}>
                <Button type="submit" text="Save" disabled={disabled} />
            </form>
        );
        const { rerender } = await render(form(false));
        const save = page.getByRole('button', { name: 'Save' });

        await save.click();

        await rerender(form(true));

        await expect.element(save).toBeDisabled();

        await save.click({ force: true });

        expect(onSubmit).toHaveBeenCalledTimes(1);
    });
});
