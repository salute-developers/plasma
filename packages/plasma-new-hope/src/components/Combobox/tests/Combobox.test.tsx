import React, { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { Combobox } from 'src/examples/components/Combobox/Combobox';

const items = [
    { value: 'north', label: 'Северная Америка' },
    { value: 'south', label: 'Южная Америка' },
    { value: 'europe', label: 'Европа' },
];
const input = () => page.getByRole('combobox');
const item = (name: string) => page.getByRole('treeitem', { name, exact: true });

describe('Combobox', () => {
    describe('keepSearchOnSelect', () => {
        for (const treeView of [false, true]) {
            describe(`treeView=${treeView}`, () => {
                const options = treeView ? [{ value: 'regions', label: 'Регионы', items }] : items;

                it.each([undefined, false, true])(
                    'keeps the query only when enabled (%s) after selecting a result',
                    async (keepSearchOnSelect) => {
                        const onChange = vi.fn();
                        await render(
                            <Combobox
                                multiple
                                items={options}
                                treeView={treeView}
                                keepSearchOnSelect={keepSearchOnSelect}
                                onChange={onChange}
                            />,
                        );

                        await input().fill('Америка');
                        await item('Северная Америка').click();

                        expect(onChange).toHaveBeenLastCalledWith(['north'], expect.objectContaining(items[0]));
                        await expect.element(input()).toHaveValue(keepSearchOnSelect ? 'Америка' : '');
                    },
                );

                it('keeps results filtered while adding and removing selections', async () => {
                    const onChange = vi.fn();
                    await render(
                        <Combobox
                            multiple
                            items={options}
                            treeView={treeView}
                            keepSearchOnSelect
                            onChange={onChange}
                        />,
                    );

                    await input().fill('Америка');
                    await item('Северная Америка').click();

                    await expect.element(item('Европа')).not.toBeInTheDocument();

                    await item('Южная Америка').click();

                    expect(onChange).toHaveBeenLastCalledWith(['north', 'south'], expect.objectContaining(items[1]));

                    await item('Северная Америка').click();

                    expect(onChange).toHaveBeenLastCalledWith(['south'], expect.objectContaining(items[0]));
                    await expect.element(input()).toHaveValue('Америка');
                });

                it('clears preserved search on Escape', async () => {
                    await render(<Combobox multiple items={options} treeView={treeView} keepSearchOnSelect />);

                    await input().fill('Америка');
                    await item('Северная Америка').click();
                    await input().click();
                    await userEvent.keyboard('{Escape}');

                    await expect.element(input()).toHaveValue('');
                });

                it('clears search when closeAfterSelect closes the list', async () => {
                    await render(
                        <Combobox multiple items={options} treeView={treeView} keepSearchOnSelect closeAfterSelect />,
                    );

                    await input().fill('Америка');
                    await item('Северная Америка').click();

                    await expect.element(input()).toHaveValue('');
                    await expect.element(item('Южная Америка')).not.toBeInTheDocument();
                });
            });
        }

        it('replaces the query with the selected label in single selection mode', async () => {
            await render(<Combobox items={items} keepSearchOnSelect />);

            await input().fill('Америка');
            await item('Северная Америка').click();

            await expect.element(input()).toHaveValue('Северная Америка');
        });
    });

    describe('onChangeValue / onChange', () => {
        it('reports the typed query and filters results without selecting an item', async () => {
            const onChangeValue = vi.fn();
            const onChange = vi.fn();
            await render(<Combobox items={items} onChangeValue={onChangeValue} onChange={onChange} />);

            await input().fill('Евр');

            expect(onChangeValue).toHaveBeenCalledExactlyOnceWith('Евр');
            expect(onChange).not.toHaveBeenCalled();
            await expect.element(item('Южная Америка')).not.toBeInTheDocument();
        });

        it('commits the clicked result without reporting another query change', async () => {
            const onChangeValue = vi.fn();
            const onChange = vi.fn();
            await render(<Combobox items={items} onChangeValue={onChangeValue} onChange={onChange} />);

            await input().fill('Евр');
            await item('Европа').click();

            expect(onChangeValue).toHaveBeenCalledTimes(1);
            expect(onChange).toHaveBeenCalledExactlyOnceWith('europe', expect.objectContaining(items[2]));
            await expect.element(input()).toHaveValue('Европа');
            await expect.element(page.getByRole('tree')).not.toBeInTheDocument();
        });
    });

    describe('onToggle', () => {
        it('opens once on input clicks and reports dismissal on outside click', async () => {
            const onToggle = vi.fn();
            const onChange = vi.fn();
            await render(
                <>
                    <button type="button">Outside</button>
                    <Combobox items={items} onToggle={onToggle} onChange={onChange} />
                </>,
            );

            await input().click();
            await input().click();

            await expect.element(page.getByRole('tree')).toBeVisible();
            expect(onToggle).toHaveBeenCalledExactlyOnceWith(true);

            await page.getByRole('button', { name: 'Outside' }).click();

            await expect.element(page.getByRole('tree')).not.toBeInTheDocument();
            expect(onToggle.mock.calls).toEqual([[true], [false]]);
            expect(onChange).not.toHaveBeenCalled();
        });
    });

    describe('selectAllOptions.onClick', () => {
        it('calls the custom select-all action once when activated from the results', async () => {
            const onClick = vi.fn();
            await render(<Combobox multiple items={items} selectAllOptions={{ label: 'Все регионы', onClick }} />);

            await input().click();
            await page.getByText('Все регионы', { exact: true }).click();

            expect(onClick).toHaveBeenCalledTimes(1);
        });
    });

    describe('keyboard navigation', () => {
        for (const treeView of [false, true]) {
            for (const multiple of [false, true]) {
                it(`moves the caret and selects text without dismissing the search (treeView=${treeView}, multiple=${multiple})`, async () => {
                    const onChange = vi.fn();
                    const onChangeValue = vi.fn();
                    const onToggle = vi.fn();
                    await render(
                        <Combobox
                            items={items}
                            treeView={treeView}
                            multiple={multiple}
                            onChange={onChange}
                            onChangeValue={onChangeValue}
                            onToggle={onToggle}
                        />,
                    );

                    await input().fill('Америка');
                    const field = input().element() as HTMLInputElement;

                    await userEvent.keyboard('{ArrowLeft}');

                    await expect.element(input()).toHaveValue('Америка');
                    expect([field.selectionStart, field.selectionEnd]).toEqual([6, 6]);

                    await userEvent.keyboard('{ArrowRight}{Shift>}{ArrowLeft}{/Shift}');

                    expect([field.selectionStart, field.selectionEnd]).toEqual([6, 7]);

                    await userEvent.keyboard('{Backspace}');

                    await expect.element(input()).toHaveValue('Америк');
                    await expect.element(input()).toHaveFocus();
                    await expect.element(item('Северная Америка')).toBeVisible();
                    await expect.element(input()).toHaveAttribute('aria-expanded', 'true');
                    expect(onChangeValue.mock.calls).toEqual([['Америка'], ['Америк']]);
                    expect(onChange).not.toHaveBeenCalled();
                    expect(onToggle).not.toHaveBeenCalledWith(false);
                });
            }
        }

        it('keeps the edited query instead of restoring the selected label', async () => {
            await render(<Combobox items={items} defaultValue="north" />);

            await input().fill('Америка');
            await userEvent.keyboard('{ArrowLeft}');

            await expect.element(input()).toHaveValue('Америка');
            await expect.element(page.getByRole('tree')).toBeVisible();
        });

        it('returns from a flat result to moving the caret without closing the list', async () => {
            const onChange = vi.fn();
            await render(<Combobox items={items} onChange={onChange} />);

            await input().fill('Америка');
            await userEvent.keyboard('{ArrowDown}{ArrowLeft}');

            await expect.element(input()).toHaveValue('Америка');
            expect((input().element() as HTMLInputElement).selectionStart).toBe(6);
            await expect.element(input()).toHaveAttribute('aria-activedescendant', '');
            await expect.element(page.getByRole('tree')).toBeVisible();
            expect(onChange).not.toHaveBeenCalled();
        });

        it.each(['Shift', 'Control', 'Alt', 'Meta'])(
            'preserves text editing with %s even when a nested result is active',
            async (modifier) => {
                await render(<Combobox items={[{ value: 'regions', label: 'Регионы', items }]} />);

                await input().fill('Америка');
                await userEvent.keyboard(`{ArrowDown}{${modifier}>}{ArrowLeft}{/${modifier}}`);

                await expect.element(input()).toHaveValue('Америка');
                await expect.element(input()).toHaveFocus();
                await expect.element(input()).toHaveAttribute('aria-activedescendant', '');
                await expect.element(page.getByRole('tree')).toBeVisible();
            },
        );

        it('collapses a text selection at the start without moving focus to a chip', async () => {
            await render(<Combobox multiple items={items} defaultValue={['north']} />);

            await input().fill('Америка');
            const field = input().element() as HTMLInputElement;
            field.setSelectionRange(0, 7);

            await userEvent.keyboard('{ArrowLeft}');

            await expect.element(input()).toHaveFocus();
            await expect.element(input()).toHaveValue('Америка');
            expect([field.selectionStart, field.selectionEnd]).toEqual([0, 0]);
            await expect.element(page.getByRole('tree')).toBeVisible();

            await userEvent.keyboard('{Shift>}{ArrowLeft}{/Shift}');

            await expect.element(input()).toHaveFocus();
            expect([field.selectionStart, field.selectionEnd]).toEqual([0, 0]);
        });

        it.each([false, true])(
            'collapses selected text when a nested result is active (treeView=%s)',
            async (treeView) => {
                await render(
                    <Combobox
                        multiple
                        items={[{ value: 'regions', label: 'Регионы', items }]}
                        defaultValue={['north']}
                        treeView={treeView}
                    />,
                );

                await input().fill('Америка');
                await userEvent.keyboard('{ArrowDown}');
                const field = input().element() as HTMLInputElement;
                field.setSelectionRange(0, 7);

                await userEvent.keyboard('{ArrowLeft}');

                await expect.element(input()).toHaveFocus();
                await expect.element(input()).toHaveValue('Америка');
                await expect.element(input()).toHaveAttribute('aria-activedescendant', '');
                await expect.element(input()).toHaveAttribute('aria-expanded', 'true');
                expect([field.selectionStart, field.selectionEnd]).toEqual([0, 0]);
            },
        );

        it.each([false, true])('preserves nested list navigation (treeView=%s)', async (treeView) => {
            await render(<Combobox items={[{ value: 'regions', label: 'Регионы', items }]} treeView={treeView} />);

            await input().click();
            await userEvent.keyboard('{ArrowDown}{ArrowRight}');

            await expect.element(item('Северная Америка')).toBeVisible();

            await userEvent.keyboard('{ArrowLeft}');

            await expect.element(item('Северная Америка')).not.toBeInTheDocument();
            await expect.element(item('Регионы')).toBeVisible();
            await expect.element(input()).toHaveAttribute('aria-expanded', 'true');
            await expect.element(input()).toHaveFocus();
        });

        it('selects an expanded tree branch without children after returning to it with ArrowUp', async () => {
            const onChange = vi.fn();
            await render(
                <Combobox
                    treeView
                    items={[
                        { value: 'regions', label: 'Регионы', items: [] },
                        { value: 'other', label: 'Прочее' },
                    ]}
                    onChange={onChange}
                />,
            );

            await input().click();
            await userEvent.keyboard('{ArrowDown}{ArrowRight}{ArrowDown}{ArrowUp}{Enter}');

            expect(onChange).toHaveBeenCalledExactlyOnceWith('regions', expect.objectContaining({ value: 'regions' }));
        });

        it('dismisses a search with Escape without committing the highlighted result', async () => {
            const onChange = vi.fn();
            const onToggle = vi.fn();
            await render(<Combobox items={items} onChange={onChange} onToggle={onToggle} />);

            await input().fill('Евр');

            await expect.element(item('Европа')).toBeVisible();

            await userEvent.keyboard('{ArrowDown}{Escape}');

            await expect.element(page.getByRole('tree')).not.toBeInTheDocument();
            expect(onChange).not.toHaveBeenCalled();
            expect(onToggle.mock.calls).toEqual([[true], [false]]);
        });

        it('commits a keyboard selection and closes the results', async () => {
            const onChange = vi.fn();
            await render(<Combobox items={[{ value: 'europe', label: 'Европа' }]} onChange={onChange} />);

            await input().fill('Евр');
            await userEvent.keyboard('{ArrowDown}{Enter}');

            expect(onChange).toHaveBeenCalledExactlyOnceWith('europe', expect.objectContaining({ label: 'Европа' }));
            // TODO: The list closes here, but onToggle currently receives no closing notification.
            await expect.element(page.getByRole('tree')).not.toBeInTheDocument();
        });

        it('keeps the selection intact when keyboard input targets a read-only control', async () => {
            const onChange = vi.fn();
            const onToggle = vi.fn();
            await render(
                <Combobox readOnly defaultValue="europe" items={items} onChange={onChange} onToggle={onToggle} />,
            );

            await page.getByRole('combobox').click();
            await userEvent.keyboard('{ArrowDown}{Enter}');

            await expect.element(page.getByRole('tree')).not.toBeInTheDocument();
            expect(onChange).not.toHaveBeenCalled();
            expect(onToggle).not.toHaveBeenCalled();
        });
    });

    describe('onScroll', () => {
        it('forwards scrolling of the results without changing the selection', async () => {
            const choices = Array.from({ length: 30 }, (_, i) => ({ value: String(i), label: `Item ${i}` }));
            const onScroll = vi.fn((event: React.UIEvent<HTMLElement>) => event.currentTarget.scrollTop);
            const onChange = vi.fn();
            await render(<Combobox items={choices} listMaxHeight="96px" onScroll={onScroll} onChange={onChange} />);

            await page.getByRole('combobox').click();

            const list = page.getByRole('tree').element();

            list.scrollTop = 64;

            await expect.poll(() => onScroll.mock.lastCall?.[0].target).toBe(list);
            expect(onScroll).toHaveReturnedWith(64);
            expect(onChange).not.toHaveBeenCalled();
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
                    <Combobox name="region" items={items} onChange={onChange} />
                </form>,
            );

            await page.getByRole('combobox').click();
            // The hidden select also emits its initial value on mount. Isolate the user selection.
            onChange.mockClear();
            await page.getByRole('treeitem', { name: 'Европа', exact: true }).click();

            const form = page.getByRole('form', { name: 'Preferences' }).element() as HTMLFormElement;

            expect(onChange.mock.results.map(({ value }) => value)).toEqual([['region', 'europe']]);
            expect(new FormData(form).getAll('region')).toEqual(['europe']);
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
                    <Combobox multiple name="languages" items={choices} onChange={onChange} />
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

    // Родитель часто создаёт items прямо в рендере, поэтому каждый перерендер передаёт новый массив
    // с тем же содержимым. Ветки, которые раскрыл пользователь, не должны от этого сворачиваться.
    describe('treeView: parent re-renders with a new items array', () => {
        const createTree = (children = items) => [
            { value: 'regions', label: 'Регионы', items: children.map((child) => ({ ...child })) },
        ];

        it('keeps a manually expanded branch after selecting its child in multiple mode', async () => {
            const onChange = vi.fn();
            const screen = await render(
                <Combobox multiple treeView items={createTree()} value={[]} onChange={onChange} />,
            );

            await input().click();
            await item('Регионы').click();
            await item('Европа').click();

            expect(onChange).toHaveBeenLastCalledWith(['europe'], expect.objectContaining({ value: 'europe' }));

            await screen.rerender(
                <Combobox multiple treeView items={createTree()} value={['europe']} onChange={onChange} />,
            );

            await expect.element(item('Европа')).toBeVisible();
            await expect.element(item('Северная Америка')).toBeVisible();
        });

        it('keeps a manually expanded branch when the parent re-renders without changes', async () => {
            const screen = await render(<Combobox treeView items={createTree()} />);

            await input().click();
            await item('Регионы').click();
            await expect.element(item('Европа')).toBeVisible();

            await screen.rerender(<Combobox treeView items={createTree()} />);

            await expect.element(item('Европа')).toBeVisible();
        });

        it('expands matching branches when items change during a search', async () => {
            const screen = await render(<Combobox treeView items={createTree(items.slice(0, 2))} />);

            await input().fill('Евр');
            await expect.element(item('Европа')).not.toBeInTheDocument();

            await screen.rerender(<Combobox treeView items={createTree()} />);

            await expect.element(item('Европа')).toBeVisible();
        });

        it('keeps a manually expanded branch when its children are loaded later', async () => {
            const screen = await render(<Combobox multiple treeView items={createTree(items.slice(0, 1))} />);

            await input().click();
            await item('Регионы').click();
            await expect.element(item('Северная Америка')).toBeVisible();

            await screen.rerender(<Combobox multiple treeView items={createTree()} />);

            await expect.element(item('Северная Америка')).toBeVisible();
            await expect.element(item('Европа')).toBeVisible();
        });

        it('selects a branch that lost its children after returning to it with ArrowUp', async () => {
            const onChange = vi.fn();
            const other = { value: 'other', label: 'Прочее' };
            const screen = await render(<Combobox treeView items={[...createTree(), other]} onChange={onChange} />);

            await input().click();
            await userEvent.keyboard('{ArrowDown}{ArrowRight}');
            await expect.element(item('Европа')).toBeVisible();

            await screen.rerender(
                <Combobox treeView items={[{ value: 'regions', label: 'Регионы' }, other]} onChange={onChange} />,
            );
            await expect.element(item('Европа')).not.toBeInTheDocument();

            await userEvent.keyboard('{ArrowDown}{ArrowUp}{Enter}');

            expect(onChange).toHaveBeenCalledExactlyOnceWith('regions', expect.objectContaining({ value: 'regions' }));
        });

        it('collapses branches once the search is cleared', async () => {
            await render(<Combobox treeView items={createTree()} />);

            await input().fill('Америка');
            await expect.element(item('Северная Америка')).toBeVisible();

            await input().fill('');

            await expect.element(item('Регионы')).toBeVisible();
            await expect.element(item('Северная Америка')).not.toBeInTheDocument();
        });
    });

    describe('treeView with renderTarget', () => {
        const tree = [{ value: 'regions', label: 'Регионы', items }];

        it('keeps manually expanded branches after selecting a leaf', async () => {
            const onChange = vi.fn();
            await render(
                <Combobox
                    treeView
                    closeAfterSelect={false}
                    items={tree}
                    renderTarget={(value: { label: string } | null) => (
                        <button type="button">{value?.label ?? 'Выбрать'}</button>
                    )}
                    onChange={onChange}
                />,
            );

            await page.getByRole('button', { name: 'Выбрать' }).click();
            await item('Регионы').click();
            await item('Европа').click();

            expect(onChange).toHaveBeenCalledExactlyOnceWith('europe', expect.objectContaining({ value: 'europe' }));
            await expect.element(page.getByRole('button', { name: 'Европа' })).toBeVisible();
            await expect.element(item('Северная Америка')).toBeVisible();
        });

        it('keeps manually expanded branches when renderTarget appears after the first selection', async () => {
            const renderTarget = (selected: { label: string }[]) => (
                <button type="button">{selected.map(({ label }) => label).join(', ')}</button>
            );
            const Example = () => {
                const [value, setValue] = useState<string[]>([]);

                return (
                    <Combobox
                        multiple
                        treeView
                        items={tree}
                        value={value}
                        onChange={setValue}
                        renderTarget={value.length ? renderTarget : undefined}
                    />
                );
            };
            await render(<Example />);

            await input().click();
            await item('Регионы').click();
            await item('Европа').click();

            await expect.element(page.getByRole('button', { name: 'Европа' })).toBeVisible();
            await expect.element(item('Северная Америка')).toBeVisible();
        });
    });

    it('proposes a controlled selection and displays it only after the parent accepts it', async () => {
        const onChange = vi.fn();
        const screen = await render(<Combobox items={items} value="north" onChange={onChange} />);
        const field = page.getByRole('combobox');

        await field.click();
        await page.getByRole('treeitem', { name: 'Европа', exact: true }).click();

        expect(onChange).toHaveBeenCalledExactlyOnceWith('europe', expect.objectContaining({ value: 'europe' }));
        await expect.element(field).toHaveValue('Северная Америка');

        await screen.rerender(<Combobox items={items} value="europe" onChange={onChange} />);

        await expect.element(field).toHaveValue('Европа');
        expect(onChange).toHaveBeenCalledTimes(1);
    });
});

describe('Combobox treeView virtual', () => {
    const LEAVES_COUNT = 10000;
    const hugeTree = [
        {
            value: 'parent',
            label: 'Родитель',
            items: Array.from({ length: LEAVES_COUNT }, (_, index) => ({
                value: `leaf-${index}`,
                label: `Лист ${index}`,
            })),
        },
        { value: 'sibling', label: 'Сосед' },
    ];
    const mountedRowsCount = () => document.querySelectorAll('[role="treeitem"]').length;

    it('mounts only visible rows of an expanded node', async () => {
        await render(<Combobox items={hugeTree} treeView virtual listMaxHeight="300px" />);
        await input().click();
        await item('Родитель').click();

        await expect.element(item('Лист 0')).toBeInTheDocument();
        expect(mountedRowsCount()).toBeLessThan(100);
        await expect.element(item('Родитель')).toHaveAttribute('aria-expanded', 'true');
        await expect.element(item('Лист 0')).toHaveAttribute('aria-level', '2');
        await expect.element(item('Лист 0')).toHaveAttribute('aria-setsize', String(LEAVES_COUNT));

        await item('Родитель').click();
        await expect.element(item('Лист 0')).not.toBeInTheDocument();
        await expect.element(item('Сосед')).toBeInTheDocument();
    });

    it('scrolls to the focused row that is not mounted yet', async () => {
        await render(<Combobox items={hugeTree} treeView virtual listMaxHeight="300px" />);
        await input().click();
        // Фокус на «Сосед», затем раскрываем «Родитель»: ArrowUp ведёт к его последнему листу.
        await userEvent.keyboard('{ArrowDown}{ArrowDown}');
        await item('Родитель').click();
        await expect.element(item('Лист 0')).toBeInTheDocument();
        // Клик по строке забирает фокус у поля ввода, возвращаем его без повторного клика.
        (input().element() as HTMLElement).focus();
        await userEvent.keyboard('{ArrowUp}');

        await expect.element(item(`Лист ${LEAVES_COUNT - 1}`)).toBeInTheDocument();
        await expect.element(item('Лист 0')).not.toBeInTheDocument();
        expect(mountedRowsCount()).toBeLessThan(100);
    });

    it('selects a leaf from the virtualized level', async () => {
        const onChange = vi.fn();
        await render(<Combobox items={hugeTree} treeView virtual listMaxHeight="300px" onChange={onChange} />);
        await input().click();
        await item('Родитель').click();
        await item('Лист 3').click();
        expect(onChange).toHaveBeenLastCalledWith('leaf-3', expect.objectContaining({ value: 'leaf-3' }));
    });
});
