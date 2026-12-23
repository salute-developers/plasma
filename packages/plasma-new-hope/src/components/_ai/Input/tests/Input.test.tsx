import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { Input } from 'src/examples/components/_ai/Input/Input';

describe('Input', () => {
    describe('onSend / onChange', () => {
        it('sends the entered message on Enter and clears the composer', async () => {
            const onSend = vi.fn();
            const onChange = vi.fn();
            await render(<Input mode="extended" onSend={onSend} onChange={onChange} />);
            const field = page.getByRole('textbox');

            await field.fill('Hello');

            expect(onChange).toHaveBeenCalledWith('Hello');

            await userEvent.keyboard('{Enter}');

            expect(onSend).toHaveBeenCalledExactlyOnceWith('Hello');
            await expect.element(field).toHaveValue('');
            expect(onChange).toHaveBeenLastCalledWith('');
        });

        it('inserts a newline on Shift+Enter and sends the multiline message only on Enter', async () => {
            const onChange = vi.fn();
            const onSend = vi.fn();
            await render(<Input mode="extended" onChange={onChange} onSend={onSend} />);
            const field = page.getByRole('textbox');

            await field.fill('First');
            await userEvent.keyboard('{End}{Shift>}{Enter}{/Shift}Second');

            await expect.element(field).toHaveValue('First\nSecond');
            expect(onChange).toHaveBeenLastCalledWith('First\nSecond');
            expect(onSend).not.toHaveBeenCalled();

            await userEvent.keyboard('{Enter}');

            expect(onSend).toHaveBeenCalledExactlyOnceWith('First\nSecond');
        });
    });

    describe('onAttachmentRemove', () => {
        it('reports the original image attachment when it is removed with Enter', async () => {
            const attachment = { id: 'image1', type: 'image' as const, label: 'Photo' };
            const onAttachmentRemove = vi.fn();
            const onSend = vi.fn();
            await render(
                <Input
                    mode="extended"
                    attachments={[attachment]}
                    onAttachmentRemove={onAttachmentRemove}
                    onSend={onSend}
                />,
            );

            await userEvent.tab();
            await userEvent.keyboard('{Enter}');

            expect(onAttachmentRemove).toHaveBeenCalledExactlyOnceWith(attachment);
            expect(onAttachmentRemove.mock.lastCall?.[0]).toBe(attachment);
            expect(onSend).not.toHaveBeenCalled();
        });
    });

    it('reports controlled edits and sends the parent value without clearing it locally', async () => {
        const onChange = vi.fn();
        const onSend = vi.fn();
        const screen = await render(<Input mode="extended" value="Saved" onChange={onChange} onSend={onSend} />);
        const field = page.getByRole('textbox');

        await field.fill('Draft');

        expect(onChange).toHaveBeenCalledExactlyOnceWith('Draft');
        await expect.element(field).toHaveValue('Saved');

        await userEvent.keyboard('{Enter}');

        expect(onSend).toHaveBeenCalledExactlyOnceWith('Saved');
        expect(onChange).toHaveBeenLastCalledWith('');
        await expect.element(field).toHaveValue('Saved');

        await screen.rerender(<Input mode="extended" value="" onChange={onChange} onSend={onSend} />);

        await expect.element(field).toHaveValue('');
        expect(onSend).toHaveBeenCalledTimes(1);
    });

    it('keeps the message after sending when clearOnSubmit is disabled', async () => {
        const onSend = vi.fn();
        await render(<Input mode="extended" clearOnSubmit={false} onSend={onSend} />);
        const field = page.getByRole('textbox');

        await field.fill('Keep me');
        await userEvent.keyboard('{Enter}');

        expect(onSend).toHaveBeenCalledExactlyOnceWith('Keep me');
        await expect.element(field).toHaveValue('Keep me');
    });
});
