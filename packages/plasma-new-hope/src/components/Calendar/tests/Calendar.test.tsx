import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { Calendar } from 'src/examples/components/Calendar/Calendar';

describe('Calendar', () => {
    describe('onChangeValue', () => {
        it('reports the day selected in the displayed month', async () => {
            const onChangeValue = vi.fn();
            await render(<Calendar value={new Date(2025, 5, 10)} onChangeValue={onChangeValue} />);

            await page.getByRole('gridcell', { name: '18', exact: true }).click();

            expect(onChangeValue).toHaveBeenCalledTimes(1);
            expect(onChangeValue.mock.calls[0][0]).toEqual(new Date(2025, 5, 18));
        });
    });

    describe('onChangeVisibleDate', () => {
        it('reports navigation across the year boundary without selecting a day', async () => {
            const onChangeValue = vi.fn();
            const onChangeVisibleDate = vi.fn();
            await render(
                <Calendar
                    value={new Date(2025, 11, 10)}
                    onChangeValue={onChangeValue}
                    onChangeVisibleDate={onChangeVisibleDate}
                />,
            );

            await page.getByRole('button', { name: 'Следующий месяц' }).click();

            expect(onChangeVisibleDate).toHaveBeenCalledExactlyOnceWith(new Date(2026, 0, 1));
            expect(onChangeValue).not.toHaveBeenCalled();
        });
    });

    describe('range selection', () => {
        it('distinguishes starting an empty range, completing it and starting over', async () => {
            const onChangeValue = vi.fn();
            const onChangeSingleValue = vi.fn();
            const onChangeStartOfRange = vi.fn();
            await render(
                <Calendar
                    isRange
                    value={[undefined, undefined]}
                    renderFromDate={new Date(2025, 5, 1)}
                    onChangeValue={onChangeValue}
                    onChangeSingleValue={onChangeSingleValue}
                    onChangeStartOfRange={onChangeStartOfRange}
                />,
            );

            await page.getByRole('gridcell', { name: '18', exact: true }).click();

            expect(onChangeSingleValue.mock.calls.map(([date]) => date)).toEqual([new Date(2025, 5, 18)]);
            expect(onChangeValue).not.toHaveBeenCalled();
            expect(onChangeStartOfRange).not.toHaveBeenCalled();

            await page.getByRole('gridcell', { name: '10', exact: true }).click();

            expect(onChangeValue.mock.calls.map(([dates]) => dates)).toEqual([
                [new Date(2025, 5, 10), new Date(2025, 5, 18)],
            ]);

            await page.getByRole('gridcell', { name: '25', exact: true }).click();

            expect(onChangeStartOfRange.mock.calls.map(([date]) => date)).toEqual([new Date(2025, 5, 25)]);
            expect(onChangeValue).toHaveBeenCalledTimes(1);
            expect(onChangeSingleValue).toHaveBeenCalledTimes(1);
        });
    });
});
