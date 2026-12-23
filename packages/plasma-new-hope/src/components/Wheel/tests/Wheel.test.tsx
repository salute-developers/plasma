import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';
import { Wheel } from 'src/examples/components/Wheel/Wheel';

describe('Wheel', () => {
    it('proposes the next column value from the keyboard', async () => {
        const onChange = vi.fn();
        const days = [
            { label: 'Monday', value: 'mon' },
            { label: 'Tuesday', value: 'tue' },
        ];
        await render(
            <Wheel columns={[{ name: 'day', label: 'Day', items: days }]} value={{ day: 'mon' }} onChange={onChange} />,
        );

        await userEvent.tab();
        await userEvent.keyboard('{ArrowDown}');

        expect(onChange).toHaveBeenCalledExactlyOnceWith({ day: 'tue' }, 'day');
    });

    it('skips disabled items and carries the untouched column value into the change', async () => {
        const onChange = vi.fn();
        const days = [
            { label: 'Monday', value: 'mon' },
            { label: 'Tuesday', value: 'tue', disabled: true },
            { label: 'Wednesday', value: 'wed' },
        ];
        const times = [
            { label: 'Morning', value: 'am' },
            { label: 'Evening', value: 'pm' },
        ];
        await render(
            <Wheel
                columns={[
                    { name: 'day', label: 'Day', items: days },
                    { name: 'time', label: 'Time', items: times },
                ]}
                value={{ day: 'mon', time: 'pm' }}
                onChange={onChange}
            />,
        );

        await userEvent.tab();
        await userEvent.keyboard('{ArrowDown}');

        expect(onChange).toHaveBeenCalledExactlyOnceWith({ day: 'wed', time: 'pm' }, 'day');
    });
});
