import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { CodeInput } from 'src/examples/components/CodeInput/CodeInput';

describe('CodeInput', () => {
    it('reports partial input and submits only the complete code', async () => {
        const onChange = vi.fn();
        const onFullCodeEnter = vi.fn();
        await render(<CodeInput codeLength={4} onChange={onChange} onFullCodeEnter={onFullCodeEnter} />);

        await page.getByRole('textbox').first().fill('1');

        expect(onChange).toHaveBeenCalledExactlyOnceWith('1');

        await userEvent.keyboard('23');

        expect(onChange).toHaveBeenLastCalledWith('123');
        expect(onFullCodeEnter).not.toHaveBeenCalled();

        await userEvent.keyboard('4');

        expect(onChange).toHaveBeenLastCalledWith('1234');
        expect(onFullCodeEnter).toHaveBeenCalledExactlyOnceWith('1234');
    });

    it('accepts a pasted code up to the configured length and submits it once', async () => {
        const onChange = vi.fn();
        const onFullCodeEnter = vi.fn();
        await render(<CodeInput codeLength={4} onChange={onChange} onFullCodeEnter={onFullCodeEnter} />);
        const field = page.getByRole('textbox').first();

        field.element().focus();

        const clipboardData = new DataTransfer();

        clipboardData.setData('text/plain', '123456');
        field.element().dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData }));

        await expect.poll(() => onFullCodeEnter.mock.calls).toEqual([['1234']]);
        expect(onChange).toHaveBeenCalledExactlyOnceWith('1234');
    });

    it('reports deletion of the last digit without submitting an incomplete code', async () => {
        const onChange = vi.fn();
        const onFullCodeEnter = vi.fn();
        await render(<CodeInput codeLength={4} onChange={onChange} onFullCodeEnter={onFullCodeEnter} />);

        await page.getByRole('textbox').first().fill('1');
        await userEvent.keyboard('23{Backspace}');

        expect(onChange).toHaveBeenLastCalledWith('12');
        expect(onFullCodeEnter).not.toHaveBeenCalled();

        await userEvent.keyboard('4');

        expect(onChange).toHaveBeenLastCalledWith('124');
        expect(onFullCodeEnter).not.toHaveBeenCalled();
    });

    it('ignores keyboard edits when disabled', async () => {
        const onChange = vi.fn();
        const onFullCodeEnter = vi.fn();
        await render(
            <>
                <CodeInput disabled onChange={onChange} onFullCodeEnter={onFullCodeEnter} />
                <button type="button">Done</button>
            </>,
        );

        await userEvent.tab();
        await userEvent.keyboard('1234');

        await Promise.all(
            page
                .getByRole('textbox')
                .elements()
                .map((field) => expect.element(field).toHaveValue('')),
        );
        expect(onChange).not.toHaveBeenCalled();
        expect(onFullCodeEnter).not.toHaveBeenCalled();
    });
});
