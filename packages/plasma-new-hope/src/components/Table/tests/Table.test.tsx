import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent, locators } from 'vitest/browser';
import type { Locator } from 'vitest/browser';
import { Table } from 'src/examples/components/Table/Table';

import { classes } from '../Table.tokens';

// Sort icons do not expose an accessible role or name.
declare module 'vitest/browser' {
    interface LocatorSelectors {
        getByCSS(css: string): Locator;
    }
}

locators.extend({
    getByCSS(css: string) {
        return `css=${css}`;
    },
});

describe('Table', () => {
    describe('onChange', () => {
        it('reports selection by row id while leaving the other row unselected', async () => {
            const onChange = vi.fn();
            await render(
                <Table
                    data={[
                        { id: 'alice', name: 'Alice' },
                        { id: 'bob', name: 'Bob' },
                    ]}
                    columns={[{ id: 'name', label: 'Name' }]}
                    enableSelection
                    onChange={onChange}
                />,
            );
            const row = page.getByRole('row', { name: /Bob/ });

            row.getByRole('checkbox').element().focus();
            await userEvent.keyboard(' ');

            expect(onChange).toHaveBeenCalledExactlyOnceWith({ selected: { bob: true }, filtered: [], sorted: [] });
            await expect.element(row.getByRole('checkbox')).toBeChecked();
            await expect.element(page.getByRole('row', { name: /Alice/ }).getByRole('checkbox')).not.toBeChecked();
        });
    });

    describe('onCellUpdate', () => {
        it('commits an edited cell on Enter with the row and column identifiers', async () => {
            const onCellUpdate = vi.fn();
            await render(
                <Table
                    data={[{ id: 'bob', name: 'Bob' }]}
                    columns={[{ id: 'name', label: 'Name', enableEditing: true }]}
                    onCellUpdate={onCellUpdate}
                />,
            );

            await page.getByRole('cell', { name: 'Bob' }).click();
            await page.getByRole('textbox').fill('Robert');

            expect(onCellUpdate).not.toHaveBeenCalled();

            await userEvent.keyboard('{Enter}');

            expect(onCellUpdate).toHaveBeenCalledExactlyOnceWith('bob', 'name', 'Robert');
            await expect.element(page.getByRole('textbox')).not.toBeInTheDocument();
        });

        it('discards the cell draft on Escape', async () => {
            const onCellUpdate = vi.fn();
            await render(
                <Table
                    data={[{ id: 'bob', name: 'Bob' }]}
                    columns={[{ id: 'name', label: 'Name', enableEditing: true }]}
                    onCellUpdate={onCellUpdate}
                />,
            );

            await page.getByRole('cell', { name: 'Bob' }).click();
            await page.getByRole('textbox').fill('Robert');
            await userEvent.keyboard('{Escape}');

            await expect.element(page.getByRole('cell', { name: 'Bob' })).toBeVisible();
            expect(onCellUpdate).not.toHaveBeenCalled();
        });
    });

    it('reports the sort column and direction without changing row selection', async () => {
        const onChange = vi.fn();
        await render(
            <Table
                data={[
                    { id: 'bob', name: 'Bob' },
                    { id: 'alice', name: 'Alice' },
                ]}
                columns={[{ id: 'name', label: 'Name', enableSorting: true }]}
                onChange={onChange}
            />,
        );

        await page.getByCSS(`.${classes.sortingDefaultIcon}`).click();

        expect(onChange).toHaveBeenLastCalledWith({
            selected: {},
            filtered: [],
            sorted: [{ id: 'name', desc: false }],
        });
        await expect.element(page.getByRole('row').nth(1)).toHaveTextContent('Alice');

        await page.getByCSS(`.${classes.sortingAscIcon}`).click();

        expect(onChange).toHaveBeenLastCalledWith({ selected: {}, filtered: [], sorted: [{ id: 'name', desc: true }] });
        await expect.element(page.getByRole('row').nth(1)).toHaveTextContent('Bob');
        expect(onChange).toHaveBeenCalledTimes(2);
    });
});
