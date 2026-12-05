import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { TimePicker } from 'src/examples/components/TimePicker/TimePicker';

describe('TimePicker', () => {
    it('reports a 24-hour value for digits entered in 12-hour mode', async () => {
        const onChange = vi.fn();
        await render(<TimePicker hasTimeFormat onChange={onChange} />);
        const input = page.getByRole('textbox');

        await input.click();
        await userEvent.keyboard('1230');

        await expect.element(input).toHaveValue('12:30');
        expect(onChange.mock.lastCall?.[1]).toMatchObject({ value: '00:30' });
    });

    it('reports opening and closing without changing the selected time', async () => {
        const onToggle = vi.fn();
        const onChange = vi.fn();
        await render(
            <>
                <button type="button">Done</button>
                <TimePicker value="10:30" onToggle={onToggle} onChange={onChange} />
            </>,
        );

        await page.getByRole('textbox').click();

        expect(onToggle.mock.calls.map(([open]) => open)).toEqual([true]);

        await page.getByRole('button', { name: 'Done' }).click();

        expect(onToggle.mock.calls.map(([open]) => open)).toEqual([true, false]);
        expect(onChange).not.toHaveBeenCalled();
    });

    it('closes on Escape without changing the selected time', async () => {
        const onToggle = vi.fn();
        const onChange = vi.fn();
        await render(<TimePicker value="10:30" onToggle={onToggle} onChange={onChange} />);
        const field = page.getByRole('textbox');

        await field.click();
        await userEvent.keyboard('{Escape}');

        expect(onToggle.mock.calls.map(([opened]) => opened)).toEqual([true, false]);
        expect(onChange).not.toHaveBeenCalled();
        await expect.element(field).toHaveValue('10:30');
    });
});
