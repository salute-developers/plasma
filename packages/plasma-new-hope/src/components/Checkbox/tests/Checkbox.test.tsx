import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { Checkbox } from 'src/examples/components/Checkbox/Checkbox';

describe('Checkbox', () => {
    describe('onChange', () => {
        it('toggles from the label and reports both checked states', async () => {
            const onChange = vi.fn((event: React.ChangeEvent<HTMLInputElement>) => event.target.checked);
            await render(<Checkbox label="Subscribe" onChange={onChange} />);
            const label = page.getByText('Subscribe');
            const checkbox = page.getByRole('checkbox', { name: 'Subscribe' });

            await label.click();

            await expect.element(checkbox).toBeChecked();

            await label.click();

            await expect.element(checkbox).not.toBeChecked();
            expect(onChange.mock.results.map(({ value }) => value)).toEqual([true, false]);
        });

        it('ignores a label click when disabled', async () => {
            const onChange = vi.fn();
            await render(<Checkbox disabled label="Subscribe" onChange={onChange} />);

            await page.getByText('Subscribe').click({ force: true });

            await expect.element(page.getByRole('checkbox')).not.toBeChecked();
            expect(onChange).not.toHaveBeenCalled();
        });
    });

    describe('keyboard navigation / onFocus / onBlur', () => {
        it('proposes the checked state on Space and reports focus leaving the controlled field', async () => {
            const onChange = vi.fn((event: React.ChangeEvent<HTMLInputElement>) => event.target.checked);
            const onFocus = vi.fn();
            const onBlur = vi.fn();
            await render(
                <>
                    <Checkbox
                        focused
                        label="Subscribe"
                        checked={false}
                        onChange={onChange}
                        onFocus={onFocus}
                        onBlur={onBlur}
                    />
                    <button type="button">Done</button>
                </>,
            );
            const field = page.getByRole('checkbox', { name: 'Subscribe' });

            await userEvent.tab();

            expect(onFocus).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ target: field.element() }));

            await userEvent.keyboard(' ');

            expect(onChange.mock.results.map(({ value }) => value)).toEqual([true]);
            await expect.element(field).not.toBeChecked();

            await userEvent.tab();

            expect(onBlur).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ target: field.element() }));
        });
    });
});
