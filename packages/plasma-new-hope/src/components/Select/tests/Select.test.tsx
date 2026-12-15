import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { Select } from 'src/examples/components/Select/Select';

import { classes } from '../Select.tokens';

const items = [
    { value: 'blue', label: 'Blue' },
    { value: 'red', label: 'Red' },
];

describe('Select', () => {
    describe('onChange', () => {
        it('reports the selected value and item and closes the list', async () => {
            const onChange = vi.fn();
            await render(<Select items={items} onChange={onChange} />);

            await page.getByRole('combobox').click();
            await page.getByRole('treeitem', { name: 'Red' }).click();

            expect(onChange).toHaveBeenCalledExactlyOnceWith('red', expect.objectContaining(items[1]));
            await expect.element(page.getByRole('tree')).not.toBeInTheDocument();
        });

        it('reports the remaining values and the removed item in multiselect mode', async () => {
            const onChange = vi.fn();
            await render(<Select items={items} multiselect defaultValue={['blue', 'red']} onChange={onChange} />);

            await page.getByRole('combobox').click();
            await page.getByRole('treeitem', { name: 'Blue', exact: true }).click();

            expect(onChange).toHaveBeenCalledExactlyOnceWith(['red'], expect.objectContaining(items[0]));
            await expect.element(page.getByRole('tree')).toBeVisible();
        });
    });

    describe('onToggle', () => {
        it('reports each toggle of the trigger without changing the selection', async () => {
            const onToggle = vi.fn();
            const onChange = vi.fn();
            await render(<Select items={items} onToggle={onToggle} onChange={onChange} />);
            const trigger = page.getByRole('combobox');

            await trigger.click();

            await expect.element(page.getByRole('tree')).toBeVisible();

            await trigger.click();

            await expect.element(page.getByRole('tree')).not.toBeInTheDocument();
            expect(onToggle.mock.calls).toEqual([[true], [false]]);
            expect(onChange).not.toHaveBeenCalled();
        });
    });

    describe('selectAllOptions.onClick', () => {
        it('calls the custom select-all action on click', async () => {
            const onClick = vi.fn();
            await render(<Select multiselect items={items} selectAllOptions={{ label: 'All colors', onClick }} />);

            await page.getByRole('combobox').click();
            await page.getByText('All colors', { exact: true }).click();

            expect(onClick).toHaveBeenCalledTimes(1);
        });
    });

    describe('onScroll', () => {
        it('forwards scrolling of the results without changing the selection', async () => {
            const choices = Array.from({ length: 30 }, (_, i) => ({ value: String(i), label: `Item ${i}` }));
            const onScroll = vi.fn((event: React.UIEvent<HTMLElement>) => event.currentTarget.scrollTop);
            const onChange = vi.fn();
            await render(<Select items={choices} listMaxHeight="96px" onScroll={onScroll} onChange={onChange} />);

            await page.getByRole('combobox').click();

            const list = page.getByRole('tree').element();

            list.scrollTop = 64;

            await expect.poll(() => onScroll.mock.lastCall?.[0].target).toBe(list);
            expect(onScroll).toHaveReturnedWith(64);
            expect(onChange).not.toHaveBeenCalled();
        });
    });

    describe('available height', () => {
        describe.each([
            ['flat', {}],
            ['tree', { treeView: true }],
            ['virtual', { virtual: true }],
            ['virtual tree', { virtual: true, treeView: true }],
        ] as const)('%s list', (_kind, props) => {
            it.each([8, 32])('keeps options reachable without flip with %ipx below the field', async (gap) => {
                const choices = Array.from({ length: 6 }, (_, index) => ({
                    value: String(index),
                    label: `Option ${index}`,
                }));
                const onChange = vi.fn();
                await render(
                    <div style={{ position: 'absolute', bottom: gap, left: 16, width: 240 }}>
                        <Select items={choices} onChange={onChange} {...props} />
                    </div>,
                );

                await page.getByRole('combobox').click();

                const firstOption = page.getByRole('treeitem', { name: 'Option 0' }).element();
                const list = firstOption.closest(`.${classes.scrollContainer}`) as HTMLElement;

                await expect.poll(() => list.clientHeight).toBeGreaterThanOrEqual(firstOption.clientHeight);
                await page.getByRole('treeitem', { name: 'Option 5' }).click();

                expect(onChange).toHaveBeenCalledExactlyOnceWith('5', expect.objectContaining(choices[5]));
                window.scrollTo(0, 0);
            });
        });

        it('recalculates the height after closing an overflowing list and reopening with more space', async () => {
            const choices = Array.from({ length: 20 }, (_, index) => ({
                value: String(index),
                label: `Option ${index}`,
            }));
            const screen = await render(
                <div style={{ position: 'absolute', bottom: 8, left: 16, width: 240 }}>
                    <Select items={choices} />
                </div>,
            );
            const trigger = page.getByRole('combobox');

            await trigger.click();

            const firstList = page.getByRole('tree').element();

            await expect.poll(() => firstList.clientHeight).toBeGreaterThan(48);
            await trigger.click();
            await screen.rerender(
                <div style={{ position: 'absolute', top: 16, left: 16, width: 240 }}>
                    <Select items={choices} />
                </div>,
            );
            window.scrollTo(0, 0);
            await trigger.click();

            const list = page.getByRole('tree').element();

            await expect.poll(() => list.getBoundingClientRect().bottom).toBeLessThan(window.innerHeight);
            expect(list.clientHeight).toBeGreaterThan(48);
        });
    });

    describe('native form', () => {
        it('emits the native selection change and includes the value in form data when named', async () => {
            const onChange = vi.fn((event: React.ChangeEvent<HTMLSelectElement>) => [
                event.target.name,
                event.target.value,
            ]);
            await render(
                <form aria-label="Preferences">
                    <Select name="color" items={items} onChange={onChange} />
                </form>,
            );

            await page.getByRole('combobox').click();
            // The hidden select also emits its initial value on mount. Isolate the user selection.
            onChange.mockClear();
            await page.getByRole('treeitem', { name: 'Red', exact: true }).click();

            const form = page.getByRole('form', { name: 'Preferences' }).element() as HTMLFormElement;

            expect(onChange.mock.results.map(({ value }) => value)).toEqual([['color', 'red']]);
            expect(new FormData(form).getAll('color')).toEqual(['red']);
        });

        it('keeps form data and the change event in sync when named options are added and removed', async () => {
            const choices = [
                { value: 'en', label: 'English' },
                { value: 'de', label: 'German' },
            ];
            const onChange = vi.fn((event: React.ChangeEvent<HTMLSelectElement>) =>
                Array.from(event.target.selectedOptions, ({ value }) => value),
            );
            await render(
                <form aria-label="Preferences">
                    <Select multiselect name="languages" items={choices} onChange={onChange} />
                </form>,
            );

            await page.getByRole('combobox').click();
            onChange.mockClear();

            const english = page.getByRole('treeitem', { name: 'English', exact: true });

            await english.click();
            await page.getByRole('treeitem', { name: 'German', exact: true }).click();

            const form = page.getByRole('form', { name: 'Preferences' }).element() as HTMLFormElement;

            expect(new FormData(form).getAll('languages')).toEqual(['en', 'de']);

            await english.click();

            expect(onChange.mock.results.map(({ value }) => value)).toEqual([['en'], ['en', 'de'], ['de']]);
            expect(new FormData(form).getAll('languages')).toEqual(['de']);
        });
    });

    describe('keyboard navigation', () => {
        it('commits a keyboard selection and closes the results', async () => {
            const onChange = vi.fn();
            await render(<Select items={[{ value: 'red', label: 'Red' }]} onChange={onChange} />);

            await page.getByRole('combobox').click();
            await userEvent.keyboard('{ArrowDown}{Enter}');

            expect(onChange).toHaveBeenCalledExactlyOnceWith('red', expect.objectContaining({ label: 'Red' }));
            // TODO: The list closes here, but onToggle currently receives no closing notification.
            await expect.element(page.getByRole('tree')).not.toBeInTheDocument();
        });

        it('keeps the selection intact when keyboard input targets a read-only control', async () => {
            const onChange = vi.fn();
            const onToggle = vi.fn();
            await render(<Select readOnly defaultValue="red" items={items} onChange={onChange} onToggle={onToggle} />);

            await page.getByRole('combobox').click();
            await userEvent.keyboard('{ArrowDown}{Enter}');

            await expect.element(page.getByRole('tree')).not.toBeInTheDocument();
            expect(onChange).not.toHaveBeenCalled();
            expect(onToggle).not.toHaveBeenCalled();
        });
    });

    it('proposes a controlled selection and displays it only after the parent accepts it', async () => {
        const onChange = vi.fn();
        const screen = await render(<Select items={items} value="blue" onChange={onChange} />);
        const field = page.getByRole('combobox');

        await field.click();
        await page.getByRole('treeitem', { name: 'Red', exact: true }).click();

        expect(onChange).toHaveBeenCalledExactlyOnceWith('red', expect.objectContaining({ value: 'red' }));
        await expect.element(field).toHaveValue('Blue');

        await screen.rerender(<Select items={items} value="red" onChange={onChange} />);

        await expect.element(field).toHaveValue('Red');
        expect(onChange).toHaveBeenCalledTimes(1);
    });
});
