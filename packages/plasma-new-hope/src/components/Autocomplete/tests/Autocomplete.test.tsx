import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { Autocomplete } from 'src/examples/components/Autocomplete/Autocomplete';

describe('Autocomplete', () => {
    describe('threshold / onSuggestionSelect', () => {
        it('keeps suggestions closed while typing below the threshold', async () => {
            const suggestion = { label: 'Paris' };
            const onSuggestionSelect = vi.fn();
            await render(
                <Autocomplete
                    suggestions={[suggestion, { label: 'London' }]}
                    threshold={2}
                    onSuggestionSelect={onSuggestionSelect}
                />,
            );

            const input = page.getByRole('combobox');

            await input.fill('P');

            await expect.element(page.getByRole('listbox')).not.toBeInTheDocument();
        });

        it('returns the clicked suggestion after typing reaches the threshold', async () => {
            const suggestion = { label: 'Paris' };
            const onSuggestionSelect = vi.fn();
            await render(
                <Autocomplete
                    suggestions={[suggestion, { label: 'London' }]}
                    threshold={2}
                    onSuggestionSelect={onSuggestionSelect}
                />,
            );

            const input = page.getByRole('combobox');

            await input.fill('Pa');
            await page.getByRole('option', { name: 'Paris' }).click();

            expect(onSuggestionSelect).toHaveBeenCalledExactlyOnceWith(suggestion);
            await expect.element(input).toHaveValue('Paris');
            await expect.element(page.getByRole('listbox')).not.toBeInTheDocument();
        });
    });

    describe('onChange / onSearch', () => {
        it('forwards edits and submits the query when no suggestion is highlighted', async () => {
            const onChange = vi.fn((event: React.ChangeEvent<HTMLInputElement>) => event.target.value);
            const onSearch = vi.fn();
            const onSuggestionSelect = vi.fn();
            await render(
                <Autocomplete
                    suggestions={[{ label: 'Paris' }]}
                    onChange={onChange}
                    onSearch={onSearch}
                    onSuggestionSelect={onSuggestionSelect}
                />,
            );
            const field = page.getByRole('combobox');

            await field.fill('Pa');

            expect(onChange.mock.results.map(({ value }) => value)).toEqual(['Pa']);

            await userEvent.keyboard('{Enter}');

            expect(onSearch).toHaveBeenCalledExactlyOnceWith(
                'Pa',
                expect.objectContaining({ target: field.element(), key: 'Enter' }),
            );
            expect(onSuggestionSelect).not.toHaveBeenCalled();
        });
    });

    describe('onFocus / onBlur', () => {
        it('reports focus and dismisses suggestions on blur without a selection', async () => {
            const onFocus = vi.fn();
            const onBlur = vi.fn();
            const onSuggestionSelect = vi.fn();
            await render(
                <>
                    <Autocomplete
                        defaultValue="Paris"
                        suggestions={[{ label: 'Paris' }]}
                        onFocus={onFocus}
                        onBlur={onBlur}
                        onSuggestionSelect={onSuggestionSelect}
                    />
                    <button type="button">Done</button>
                </>,
            );
            const field = page.getByRole('combobox');

            await field.click();

            expect(onFocus).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ target: field.element() }));
            await expect.element(page.getByRole('listbox')).toBeVisible();

            await userEvent.tab();

            expect(onBlur).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ target: field.element() }));
            expect(onSuggestionSelect).not.toHaveBeenCalled();
            await expect.element(page.getByRole('listbox')).not.toBeInTheDocument();
        });
    });

    it('selects the highlighted suggestion with Enter without submitting the query', async () => {
        const suggestion = { label: 'Paris' };
        const onSuggestionSelect = vi.fn();
        const onSearch = vi.fn();
        await render(
            <Autocomplete
                suggestions={[suggestion, { label: 'London' }]}
                onSuggestionSelect={onSuggestionSelect}
                onSearch={onSearch}
            />,
        );
        const field = page.getByRole('combobox');

        await field.fill('Pa');
        await userEvent.keyboard('{ArrowDown}{Enter}');

        expect(onSuggestionSelect).toHaveBeenCalledExactlyOnceWith(suggestion);
        expect(onSearch).not.toHaveBeenCalled();
        await expect.element(field).toHaveValue('Paris');
        await expect.element(page.getByRole('listbox')).not.toBeInTheDocument();
    });
});
