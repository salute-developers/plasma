import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { Mask } from 'src/examples/components/Mask/Mask';

describe('Mask', () => {
    it('reports the formatted value when digits cross a separator', async () => {
        const onValueChange = vi.fn();
        await render(<Mask mask="00-00" onValueChange={onValueChange} />);

        await page.getByRole('textbox').click();
        await userEvent.keyboard('1234');

        await expect.element(page.getByRole('textbox')).toHaveValue('12-34');
        expect(onValueChange).toHaveBeenLastCalledWith(expect.objectContaining({ maskedValue: '12-34' }));
    });

    it('keeps the masked value when an invalid character is typed', async () => {
        const onValueChange = vi.fn();
        await render(<Mask mask="00-00" onValueChange={onValueChange} />);
        const field = page.getByRole('textbox');

        await field.click();
        await userEvent.keyboard('123');
        await userEvent.keyboard('X');

        await expect.element(field).toHaveValue('12-3');
        expect(onValueChange).toHaveBeenLastCalledWith(expect.objectContaining({ maskedValue: '12-3' }));
    });

    it('reports the masked value after deleting the last digit', async () => {
        const onValueChange = vi.fn();
        await render(<Mask mask="00-00" onValueChange={onValueChange} />);
        const field = page.getByRole('textbox');

        await field.click();
        await userEvent.keyboard('123');
        await userEvent.keyboard('4{Backspace}');

        await expect.element(field).toHaveValue('12-3');
        expect(onValueChange).toHaveBeenLastCalledWith(expect.objectContaining({ maskedValue: '12-3', value: '12-3' }));
    });
});
