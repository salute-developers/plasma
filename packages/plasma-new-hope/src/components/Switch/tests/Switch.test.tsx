import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { Switch } from 'src/examples/components/Switch/Switch';

describe('Switch', () => {
    it('reports a toggle and reflects the value accepted by the parent', async () => {
        const onChange = vi.fn((event: React.ChangeEvent<HTMLInputElement>) => event.target.checked);
        const { rerender } = await render(<Switch label="Alerts" checked={false} onChange={onChange} />);

        await page.getByText('Alerts').click();

        expect(onChange).toHaveReturnedTimes(1);
        expect(onChange).toHaveReturnedWith(true);

        const control = page.getByRole('switch', { name: 'Alerts' });

        await expect.element(control).not.toBeChecked();

        await rerender(<Switch label="Alerts" checked onChange={onChange} />);

        await expect.element(control).toBeChecked();
        await expect.element(control).toHaveAttribute('aria-checked', 'true');
        expect(onChange).toHaveBeenCalledTimes(1);
    });

    it('sends focus, keyboard toggle and blur from the same native control', async () => {
        const onFocus = vi.fn();
        const onBlur = vi.fn();
        const onChange = vi.fn((event: React.ChangeEvent<HTMLInputElement>) => event.target.checked);
        await render(
            <>
                <Switch label="Alerts" onFocus={onFocus} onChange={onChange} onBlur={onBlur} />
                <button type="button">Done</button>
            </>,
        );
        const control = page.getByRole('switch', { name: 'Alerts' });

        await userEvent.tab();

        expect(onFocus).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ target: control.element() }));

        await userEvent.keyboard(' ');

        expect(onChange.mock.results.map(({ value }) => value)).toEqual([true]);

        await userEvent.tab();

        expect(onBlur).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ target: control.element() }));
        await expect.element(control).toBeChecked();
    });

    it('skips a disabled switch and preserves its checked state without emitting a toggle', async () => {
        const onChange = vi.fn();
        await render(
            <>
                <Switch disabled defaultChecked label="Alerts" onChange={onChange} />
                <button type="button">Done</button>
            </>,
        );

        await userEvent.tab();
        await userEvent.keyboard(' ');

        await expect.element(page.getByRole('switch', { name: 'Alerts' })).toBeDisabled();
        await expect.element(page.getByRole('switch', { name: 'Alerts' })).toBeChecked();
        await expect.element(page.getByRole('button', { name: 'Done' })).toHaveFocus();
        expect(onChange).not.toHaveBeenCalled();
    });
});
