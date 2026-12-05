import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { TimePickerGrid } from 'src/examples/components/TimePickerGrid/TimePickerGrid';

describe('TimePickerGrid', () => {
    it('reports the selected minute while preserving the hour', async () => {
        const onChange = vi.fn();
        await render(<TimePickerGrid value="08:00" columnsQuantity={2} multiplicityMinutes={15} onChange={onChange} />);

        await page.getByText('30', { exact: true }).click();

        expect(onChange).toHaveBeenCalledExactlyOnceWith(
            expect.objectContaining({ timeValues: expect.objectContaining({ hour: 8, minute: 30 }) }),
        );
    });

    it('ignores a disabled minute and reports the next enabled choice', async () => {
        const onChange = vi.fn();
        await render(
            <TimePickerGrid
                value="08:00"
                columnsQuantity={2}
                multiplicityMinutes={15}
                disabledValues={{ minute: [30] }}
                onChange={onChange}
            />,
        );

        await page.getByText('30', { exact: true }).click({ force: true });

        expect(onChange).not.toHaveBeenCalled();

        await page.getByText('45', { exact: true }).click();

        expect(onChange).toHaveBeenCalledExactlyOnceWith(
            expect.objectContaining({ timeValues: expect.objectContaining({ hour: 8, minute: 45 }) }),
        );
    });
});
