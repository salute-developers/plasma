import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { TextArea } from 'src/examples/components/TextArea/TextArea';

describe('TextArea', () => {
    it('reports multiline edits and preserves the value when focus leaves the field', async () => {
        const onChange = vi.fn((event: React.ChangeEvent<HTMLTextAreaElement>) => event.target.value);
        const onBlur = vi.fn();
        await render(<TextArea label="Comment" onChange={onChange} onBlur={onBlur} />);
        const field = page.getByRole('textbox', { name: 'Comment' });

        await field.fill('First\nSecond');
        await userEvent.tab();

        expect(onChange).toHaveReturnedWith('First\nSecond');
        expect(onBlur).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ target: field.element() }));
        await expect.element(field).toHaveValue('First\nSecond');
    });

    it('forwards a scroll event from the multiline field without emitting an edit', async () => {
        const onScroll = vi.fn((event: React.UIEvent<HTMLTextAreaElement>) => event.currentTarget.scrollTop);
        const onChange = vi.fn();
        const value = Array.from({ length: 40 }, (_, i) => String(i)).join('\n');
        await render(<TextArea label="Notes" rows={2} value={value} onScroll={onScroll} onChange={onChange} />);
        const field = page.getByRole('textbox', { name: 'Notes' }).element();

        field.scrollTop = 48;

        await expect.poll(() => onScroll.mock.lastCall?.[0].target).toBe(field);
        expect(onScroll).toHaveReturnedWith(48);
        expect(onChange).not.toHaveBeenCalled();
    });

    it('reports a controlled edit and waits for the parent to update the value', async () => {
        const onChange = vi.fn((event: React.ChangeEvent<HTMLTextAreaElement>) => event.target.value);
        const screen = await render(<TextArea value="Original" onChange={onChange} />);
        const field = page.getByRole('textbox');

        await field.fill('Proposed');

        expect(onChange).toHaveReturnedTimes(1);
        expect(onChange).toHaveReturnedWith('Proposed');
        await expect.element(field).toHaveValue('Original');

        await screen.rerender(<TextArea value="Accepted" onChange={onChange} />);

        await expect.element(field).toHaveValue('Accepted');
        expect(onChange).toHaveBeenCalledTimes(1);
    });

    it('forwards focus and blur from the multiline field', async () => {
        const onFocus = vi.fn();
        const onBlur = vi.fn();
        await render(
            <>
                <TextArea onFocus={onFocus} onBlur={onBlur} />
                <button type="button">Done</button>
            </>,
        );
        const field = page.getByRole('textbox');

        await userEvent.tab();

        await expect.element(field).toHaveFocus();
        expect(onFocus).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ target: field.element() }));

        await userEvent.tab();

        expect(onBlur).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ target: field.element() }));
    });

    it('prevents keyboard editing of a read-only value', async () => {
        const onChange = vi.fn();
        await render(<TextArea readOnly defaultValue="Saved" onChange={onChange} />);

        await userEvent.tab();
        await userEvent.keyboard('draft');

        await expect.element(page.getByRole('textbox')).toHaveAttribute('readonly');
        await expect.element(page.getByRole('textbox')).toHaveValue('Saved');
        expect(onChange).not.toHaveBeenCalled();
    });
});
