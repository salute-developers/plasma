import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { UserMessage } from 'src/examples/components/_ai/UserMessage/UserMessage';

describe('UserMessage', () => {
    describe('isEditing / onEdit', () => {
        it('switches from a displayed message to an editable text area', async () => {
            const onEdit = vi.fn((event: React.ChangeEvent<HTMLTextAreaElement>) => event.target.value);
            const { rerender } = await render(<UserMessage value="Draft" />);

            await expect.element(page.getByText('Draft')).toBeVisible();
            await expect.element(page.getByRole('textbox')).not.toBeInTheDocument();

            await rerender(<UserMessage value="Draft" isEditing onEdit={onEdit} />);

            await page.getByRole('textbox').fill('Revised');

            expect(onEdit).toHaveReturnedWith('Revised');
        });
    });

    describe('onEditKeyDown', () => {
        it('forwards editor navigation keys without changing the message', async () => {
            const onEditKeyDown = vi.fn();
            const onEdit = vi.fn();
            await render(<UserMessage isEditing value="Draft" onEditKeyDown={onEditKeyDown} onEdit={onEdit} />);
            const editor = page.getByRole('textbox');

            await editor.click();
            await userEvent.keyboard('{ArrowLeft}');

            expect(onEditKeyDown).toHaveBeenCalledExactlyOnceWith(
                expect.objectContaining({ key: 'ArrowLeft', target: editor.element() }),
            );
            expect(onEdit).not.toHaveBeenCalled();
        });
    });

    describe('onFocus / onBlur', () => {
        it('forwards focus and blur from the message editor', async () => {
            const onFocus = vi.fn();
            const onBlur = vi.fn();
            await render(
                <>
                    <UserMessage isEditing value="Draft" onFocus={onFocus} onBlur={onBlur} />
                    <button type="button">Done</button>
                </>,
            );
            const editor = page.getByRole('textbox');

            await editor.click();

            expect(onFocus).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ target: editor.element() }));

            await page.getByRole('button', { name: 'Done' }).click();

            expect(onBlur).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ target: editor.element() }));
        });
    });
});
