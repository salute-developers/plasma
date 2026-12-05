import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { NumberInput } from 'src/examples/components/NumberInput/NumberInput';

describe('NumberInput', () => {
    it('steps in both directions from the current input value', async () => {
        const onIncrement = vi.fn();
        const onDecrement = vi.fn();
        const onChange = vi.fn();
        await render(
            <NumberInput
                defaultValue={5}
                step={2}
                onIncrement={onIncrement}
                onDecrement={onDecrement}
                onChange={onChange}
            />,
        );

        await userEvent.tab();
        await userEvent.keyboard('{ArrowUp}{ArrowDown}');

        expect(onIncrement).toHaveBeenCalledExactlyOnceWith(7);
        expect(onDecrement).toHaveBeenCalledExactlyOnceWith(5);
        expect(onChange.mock.calls).toEqual([
            [null, 7],
            [null, 5],
        ]);
    });

    it('checks the proposed increment before notifying change handlers', async () => {
        const isAllowed = vi.fn(({ floatValue }) => floatValue <= 5);
        const onIncrement = vi.fn();
        const onChange = vi.fn();
        await render(
            <NumberInput defaultValue={5} isAllowed={isAllowed} onIncrement={onIncrement} onChange={onChange} />,
        );

        await userEvent.tab();
        await userEvent.keyboard('{ArrowUp}');

        expect(isAllowed).toHaveBeenCalledWith({ value: '6', formattedValue: '6', floatValue: 6 });
        expect(onIncrement).not.toHaveBeenCalled();
        expect(onChange).not.toHaveBeenCalled();
        await expect.element(page.getByRole('textbox')).toHaveValue('5');
    });

    it('clamps keyboard step callbacks to min and max', async () => {
        const onChange = vi.fn();
        const onIncrement = vi.fn();
        const onDecrement = vi.fn();
        await render(
            <NumberInput
                min={0}
                max={2}
                defaultValue={1}
                onChange={onChange}
                onIncrement={onIncrement}
                onDecrement={onDecrement}
            />,
        );

        await userEvent.tab();
        await userEvent.keyboard('{ArrowUp}{ArrowUp}{ArrowDown}{ArrowDown}{ArrowDown}');

        await expect.element(page.getByRole('textbox')).toHaveValue('0');
        expect(onIncrement.mock.calls).toEqual([[2], [2]]);
        expect(onDecrement.mock.calls).toEqual([[1], [0], [0]]);
        expect(onChange.mock.calls).toEqual([
            [null, 2],
            [null, 2],
            [null, 1],
            [null, 0],
            [null, 0],
        ]);
    });

    it('reports a controlled step without replacing the parent value', async () => {
        const onChange = vi.fn();
        const screen = await render(<NumberInput value={5} step={2} onChange={onChange} />);

        await userEvent.tab();
        await userEvent.keyboard('{ArrowUp}');

        expect(onChange).toHaveBeenCalledExactlyOnceWith(null, 7);
        await expect.element(page.getByRole('textbox')).toHaveValue('5');

        await screen.rerender(<NumberInput value={7} step={2} onChange={onChange} />);

        await expect.element(page.getByRole('textbox')).toHaveValue('7');
        expect(onChange).toHaveBeenCalledTimes(1);
    });
});
