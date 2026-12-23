import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { RatingInput } from 'src/examples/components/RatingInput/RatingInput';

describe('RatingInput', () => {
    describe('onChange', () => {
        it('moves the selected rating one step with the keyboard', async () => {
            const onChange = vi.fn();
            await render(<RatingInput defaultValue={2} onChange={onChange} />);

            await userEvent.tab();
            await userEvent.keyboard('{ArrowRight}');

            expect(onChange).toHaveBeenCalledExactlyOnceWith(3);
            await expect.element(page.getByRole('radio', { name: '3 из 5' })).toBeChecked();
        });
    });

    describe('onHoverChange', () => {
        it('reports a hover preview and clears it on leave without committing a rating', async () => {
            const onChange = vi.fn();
            const onHoverChange = vi.fn();
            await render(
                <>
                    <RatingInput defaultValue={2} onHoverChange={onHoverChange} onChange={onChange} />
                    <button type="button">Outside</button>
                </>,
            );

            await page.getByRole('radio', { name: '3 из 5' }).hover();

            expect(onHoverChange).toHaveBeenLastCalledWith(3);

            await page.getByRole('button', { name: 'Outside' }).hover();

            expect(onHoverChange).toHaveBeenLastCalledWith(null);
            expect(onChange).not.toHaveBeenCalled();
            await expect.element(page.getByRole('radio', { name: '2 из 5' })).toBeChecked();
        });
    });

    describe('allowClear', () => {
        it('clears the current rating on a second click when allowClear is enabled', async () => {
            const onChange = vi.fn();
            await render(<RatingInput allowClear onChange={onChange} />);
            const choice = page.getByRole('radio', { name: '2 из 5' });

            await choice.click();
            await choice.click();

            expect(onChange.mock.calls).toEqual([[2], [null]]);
            await expect.element(choice).not.toBeChecked();
        });
    });
});
