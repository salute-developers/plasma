import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { NumberFormat } from 'src/examples/components/NumberFormat/NumberFormat';

describe('NumberFormat', () => {
    it('reports the numeric and formatted value when typing', async () => {
        const onChange = vi.fn();
        await render(<NumberFormat thousandSeparator=" " onChange={onChange} />);
        const input = page.getByRole('textbox');

        await input.fill('12345');

        await expect.element(input).toHaveValue('12 345');
        expect(onChange).toHaveBeenLastCalledWith(expect.anything(), {
            value: '12345',
            floatValue: 12345,
            formattedValue: '12 345',
        });
    });

    it('rejects disallowed input before emitting a change and still accepts the next valid edit', async () => {
        const isAllowed = vi.fn(({ floatValue }) => floatValue === undefined || floatValue <= 100);
        const onChange = vi.fn();
        await render(<NumberFormat defaultValue={10} isAllowed={isAllowed} onChange={onChange} />);
        const field = page.getByRole('textbox');

        await field.fill('150');

        expect(isAllowed).toHaveBeenCalledWith({ value: '150', floatValue: 150, formattedValue: '150' });
        expect(onChange).not.toHaveBeenCalled();
        await expect.element(field).toHaveValue('10');

        await field.fill('75');

        expect(onChange).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ target: field.element() }), {
            value: '75',
            floatValue: 75,
            formattedValue: '75',
        });
    });
});
