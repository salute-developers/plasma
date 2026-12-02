import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { Dropdown } from 'src/examples/components/Dropdown/Dropdown';

const items = [{ value: 'save', label: 'Save' }];

describe('Dropdown', () => {
    describe('onItemSelect', () => {
        it('selects the clicked item and reports opening and closing the menu', async () => {
            const onToggle = vi.fn();
            const onItemSelect = vi.fn();
            await render(
                <Dropdown items={items} onToggle={onToggle} onItemSelect={onItemSelect}>
                    <button type="button">Actions</button>
                </Dropdown>,
            );

            const trigger = page.getByRole('combobox');

            await trigger.click();

            await expect.element(trigger).toHaveAttribute('aria-expanded', 'true');

            await page.getByRole('option', { name: 'Save' }).click();

            expect(onItemSelect).toHaveBeenCalledExactlyOnceWith(items[0], expect.objectContaining({ type: 'click' }));
            expect(onItemSelect.mock.calls[0][0]).toBe(items[0]);
            expect(onToggle.mock.calls.map(([opened]) => opened)).toEqual([true, false]);
            await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
        });

        it('keeps the list open when a disabled option is clicked', async () => {
            const onItemSelect = vi.fn();
            const onToggle = vi.fn();
            await render(
                <Dropdown items={[{ ...items[0], disabled: true }]} onItemSelect={onItemSelect} onToggle={onToggle}>
                    <button type="button">Actions</button>
                </Dropdown>,
            );

            await page.getByRole('combobox').click();

            const disabledOption = page.getByRole('option', { name: 'Save' });

            await expect.element(disabledOption).toHaveAttribute('aria-disabled', 'true');

            await disabledOption.click({ force: true });

            expect(onItemSelect).not.toHaveBeenCalled();
            expect(onToggle.mock.calls.map(([open]) => open)).toEqual([true]);
            await expect.element(page.getByRole('tree')).toBeVisible();
        });
    });

    describe('onToggle', () => {
        it('ignores a disabled trigger without reporting a toggle', async () => {
            const onToggle = vi.fn();
            await render(
                <Dropdown disabled items={items} onToggle={onToggle}>
                    <button type="button">Actions</button>
                </Dropdown>,
            );

            await page.getByRole('combobox').click();

            await expect.element(page.getByRole('tree')).not.toBeInTheDocument();
            expect(onToggle).not.toHaveBeenCalled();
        });
    });

    describe('onHover', () => {
        it('reports the index and original item on hover without selecting it', async () => {
            const choices = [...items, { value: 'print', label: 'Print' }];
            const onHover = vi.fn();
            const onItemSelect = vi.fn();
            await render(
                <Dropdown items={choices} onHover={onHover} onItemSelect={onItemSelect}>
                    <button type="button">Actions</button>
                </Dropdown>,
            );

            await page.getByRole('combobox').click();
            await page.getByRole('option', { name: 'Print' }).hover();

            expect(onHover).toHaveBeenLastCalledWith(1, choices[1]);
            expect(onHover.mock.lastCall?.[1]).toBe(choices[1]);
            expect(onItemSelect).not.toHaveBeenCalled();
        });
    });

    describe('keyboard navigation', () => {
        it('dismisses the menu with Escape without selecting an item', async () => {
            const onItemSelect = vi.fn();
            await render(
                <Dropdown items={items} onItemSelect={onItemSelect}>
                    <button type="button">Actions</button>
                </Dropdown>,
            );

            await page.getByRole('combobox').click();

            await expect.element(page.getByRole('tree')).toBeVisible();

            await userEvent.keyboard('{Escape}');

            await expect.element(page.getByRole('tree')).not.toBeInTheDocument();
            expect(onItemSelect).not.toHaveBeenCalled();
        });

        it('opens from the keyboard and returns the focused option with its key event', async () => {
            const onItemSelect = vi.fn();
            const onToggle = vi.fn();
            await render(
                <Dropdown
                    items={[...items, { value: 'print', label: 'Print' }]}
                    onToggle={onToggle}
                    onItemSelect={onItemSelect}
                >
                    <button type="button">Actions</button>
                </Dropdown>,
            );

            await userEvent.tab();
            await userEvent.keyboard('{ArrowDown}{ArrowDown}');

            expect(onItemSelect).not.toHaveBeenCalled();

            await userEvent.keyboard('{Enter}');

            expect(onItemSelect).toHaveBeenCalledExactlyOnceWith(
                { value: 'print', label: 'Print' },
                expect.objectContaining({ key: 'Enter', type: 'keydown' }),
            );
            expect(onToggle.mock.calls.map(([open]) => open)).toEqual([true, false]);
            await expect.element(page.getByRole('tree')).not.toBeInTheDocument();
        });

        it('opens a submenu with the keyboard and selects only its leaf', async () => {
            const leaf = { value: 'pdf', label: 'PDF' };
            const onItemSelect = vi.fn();
            const onToggle = vi.fn();
            await render(
                <Dropdown
                    items={[{ value: 'export', label: 'Export', items: [leaf] }]}
                    onItemSelect={onItemSelect}
                    onToggle={onToggle}
                >
                    <button type="button">Actions</button>
                </Dropdown>,
            );

            await userEvent.tab();
            await userEvent.keyboard('{ArrowDown}{ArrowRight}');

            await expect.element(page.getByRole('option', { name: 'PDF', exact: true })).toBeVisible();
            expect(onItemSelect).not.toHaveBeenCalled();

            await userEvent.keyboard('{ArrowRight}{Enter}');

            expect(onItemSelect).toHaveBeenCalledExactlyOnceWith(leaf, expect.objectContaining({ key: 'Enter' }));
            expect(onToggle.mock.calls.map(([open]) => open)).toEqual([true, false]);
            await expect.element(page.getByRole('tree')).not.toBeInTheDocument();
        });
    });
});
