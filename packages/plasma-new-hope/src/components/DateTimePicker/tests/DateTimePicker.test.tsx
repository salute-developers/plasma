import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { DateTimePicker } from 'src/examples/components/DateTimePicker/DateTimePicker';

describe('DateTimePicker', () => {
    it('reports opening the picker and dismissing it from outside', async () => {
        const onToggle = vi.fn();
        await render(
            <>
                <DateTimePicker onToggle={onToggle} />
                <button type="button">Outside</button>
            </>,
        );

        await page.getByRole('textbox').first().click();

        await expect.element(page.getByRole('grid')).toBeVisible();

        await page.getByRole('button', { name: 'Outside' }).click();

        await expect.element(page.getByRole('grid')).not.toBeInTheDocument();
        expect(onToggle.mock.calls.map(([opened]) => opened)).toEqual([true, false]);
    });

    it('reports a draft while typing and commits the complete local date and time', async () => {
        const onChangeValue = vi.fn();
        const onCommitDate = vi.fn();
        await render(
            <DateTimePicker hasTimeFormat maskWithFormat onChangeValue={onChangeValue} onCommitDate={onCommitDate} />,
        );
        const field = page.getByRole('textbox').first();

        await field.click();
        await userEvent.keyboard('15');

        expect(onChangeValue).toHaveBeenCalled();
        expect(onCommitDate).not.toHaveBeenCalled();

        await userEvent.keyboard('062024173000');

        const value = '15.06.2024 17:30:00';
        const originalDate = new Date(2024, 5, 15, 17, 30);

        expect(onChangeValue).toHaveBeenLastCalledWith(
            expect.objectContaining({ target: field.element() }),
            value,
            expect.objectContaining({ originalDate }),
        );
        expect(onCommitDate).toHaveBeenLastCalledWith(value, expect.objectContaining({ originalDate }));
        await expect.element(field).toHaveValue('15.06.2024 05:30:00');
    });

    it('keeps the input blur commit separate from calendar navigation', async () => {
        const onChangeVisibleDate = vi.fn();
        const onCommitDate = vi.fn();
        const onChangeValue = vi.fn();
        await render(
            <DateTimePicker
                defaultDate={new Date(2025, 11, 10, 10, 30)}
                onChangeVisibleDate={onChangeVisibleDate}
                onCommitDate={onCommitDate}
                onChangeValue={onChangeValue}
            />,
        );

        await page.getByRole('textbox').first().click();
        await expect.element(page.getByRole('grid')).toBeVisible();
        await userEvent.tab();
        await expect.element(page.getByRole('textbox').first()).not.toHaveFocus();
        await expect.poll(() => onCommitDate.mock.calls.length).toBe(1);
        expect(onCommitDate).toHaveBeenCalledWith(
            '10.12.2025 10:30:00',
            expect.objectContaining({ originalDate: new Date(2025, 11, 10, 10, 30) }),
        );
        expect(onChangeValue).toHaveBeenCalledExactlyOnceWith(
            expect.objectContaining({ type: 'blur' }),
            '10.12.2025 10:30:00',
            expect.objectContaining({ originalDate: new Date(2025, 11, 10, 10, 30) }),
        );
        onCommitDate.mockClear();
        onChangeValue.mockClear();

        await page.getByRole('button', { name: 'Следующий месяц' }).click();

        await expect.poll(() => onChangeVisibleDate.mock.calls).toEqual([[new Date(2026, 0, 1)]]);
        expect(onCommitDate).not.toHaveBeenCalled();
        expect(onChangeValue).not.toHaveBeenCalled();
    });
});
