import React from 'react';
import { describe, expect, it, onTestFinished as registerTestCleanup, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { Select } from 'src/examples/components/Select/Select';

import { classes, privateTokens } from '../Select.tokens';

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
        const choices = Array.from({ length: 20 }, (_, index) => ({
            value: String(index),
            label: `Option ${index}`,
        }));

        const getList = (name = 'Option 0') => {
            const firstOption = page.getByRole('treeitem', { name }).element();
            const list = firstOption.closest(`.${classes.scrollContainer}`) as HTMLElement;

            return { firstOption, list };
        };

        const expectScrollableList = async () => {
            const { list, firstOption } = getList();

            await expect.poll(() => list.getBoundingClientRect().bottom).toBeLessThan(window.innerHeight);
            expect(list.getBoundingClientRect().top).toBeGreaterThanOrEqual(0);
            expect(list.clientHeight).toBeGreaterThanOrEqual(firstOption.clientHeight);
            expect(list.scrollHeight).toBeGreaterThan(list.clientHeight);
        };

        describe.each([
            ['flat', {}],
            ['tree', { treeView: true }],
            ['virtual', { virtual: true }],
            ['virtual tree', { virtual: true, treeView: true }],
        ] as const)('%s list', (_kind, props) => {
            it.each(['calc(100% - 20px)', 'var(--missing-height, 100%)'])(
                'keeps the available height limit for listMaxHeight=%s',
                async (listMaxHeight) => {
                    await render(<Select items={choices} listMaxHeight={listMaxHeight} {...props} />);

                    await page.getByRole('combobox').click();

                    await expectScrollableList();
                },
            );

            it('scrolls within the space below the field', async () => {
                await render(
                    <div style={{ position: 'absolute', bottom: 180, left: 16, width: 240 }}>
                        <Select items={choices} {...props} />
                    </div>,
                );

                await page.getByRole('combobox').click();

                await expectScrollableList();
            });

            it.each([8, 32])('keeps options reachable without flip with %ipx below the field', async (gap) => {
                const onChange = vi.fn();
                await render(
                    <div style={{ position: 'absolute', bottom: gap, left: 16, width: 240 }}>
                        <Select items={choices.slice(0, 6)} onChange={onChange} {...props} />
                    </div>,
                );

                await page.getByRole('combobox').click();

                const { list, firstOption } = getList();

                await expect.poll(() => list.clientHeight).toBeGreaterThanOrEqual(firstOption.clientHeight);
                await page.getByRole('treeitem', { name: 'Option 5' }).click();

                expect(onChange).toHaveBeenCalledExactlyOnceWith('5', expect.objectContaining(choices[5]));
                window.scrollTo(0, 0);
            });
        });

        it.each([
            ['var(--list-limit, 100%)', 140],
            ['calc(var(--list-limit, 100%) - 20px)', 120],
            ['var(--missing-height, var(--list-limit, 100%))', 140],
        ] as const)('uses the resolved CSS limit for listMaxHeight=%s', async (listMaxHeight, expectedHeight) => {
            await render(
                <div style={{ '--list-limit': '140px' } as React.CSSProperties}>
                    <Select items={choices} listMaxHeight={listMaxHeight} />
                </div>,
            );

            await page.getByRole('combobox').click();

            const { list } = getList();
            await expect.poll(() => list.clientHeight).toBe(expectedHeight);
        });

        it('keeps the focused option below the sticky select-all row when navigating with arrow keys', async () => {
            const onChange = vi.fn();
            const onClick = vi.fn();
            await render(
                <div style={{ position: 'absolute', bottom: 130, left: 16, width: 240 }}>
                    <Select
                        multiselect
                        items={choices}
                        selectAllOptions={{ label: 'All options', sticky: true, onClick }}
                        onChange={onChange}
                    />
                </div>,
            );

            await page.getByRole('combobox').click();
            await userEvent.keyboard('{ArrowDown>3/}');

            const option = page.getByRole('treeitem', { name: 'Option 2', exact: true });
            const { list } = getList();
            const selectAll = page
                .getByText('All options')
                .element()
                .closest('[data-select-all-sticky]') as HTMLElement;

            await expect
                .poll(() => {
                    const { top, bottom } = option.element().getBoundingClientRect();
                    return (
                        top >= selectAll.getBoundingClientRect().bottom && bottom <= list.getBoundingClientRect().bottom
                    );
                })
                .toBe(true);
            await option.click();

            expect(onClick).not.toHaveBeenCalled();
            expect(onChange).toHaveBeenCalledExactlyOnceWith(['2'], expect.objectContaining(choices[2]));
        });

        it('keeps options reachable when a sticky select-all row would cover the list', async () => {
            const onChange = vi.fn();
            await render(
                <div style={{ position: 'absolute', bottom: 70, left: 16, width: 240 }}>
                    <Select
                        multiselect
                        items={choices.slice(0, 6)}
                        selectAllOptions={{ label: 'All options', sticky: true }}
                        onChange={onChange}
                    />
                </div>,
            );

            await page.getByRole('combobox').click();

            const { list, firstOption } = getList();
            const selectAll = page.getByText('All options').element();
            await expect
                .poll(() => list.clientHeight)
                .toBeGreaterThanOrEqual(firstOption.clientHeight + selectAll.clientHeight);

            await page.getByRole('treeitem', { name: 'Option 5' }).click();

            expect(onChange).toHaveBeenCalledExactlyOnceWith(['5'], expect.objectContaining(choices[5]));
            window.scrollTo(0, 0);
        });

        const positionedSelect = (
            select: React.ReactElement,
            position: Pick<React.CSSProperties, 'top' | 'bottom'> = { top: 580 },
        ) => <div style={{ position: 'absolute', left: 16, width: 240, ...position }}>{select}</div>;

        const expectAbove = (list: HTMLElement, trigger: Element) =>
            expect
                .poll(() => list.getBoundingClientRect().bottom)
                .toBeLessThanOrEqual(trigger.getBoundingClientRect().top);

        const waitForPositioning = () =>
            new Promise<void>((resolve) => {
                requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
            });

        it('flips above the field when more options load after opening', async () => {
            const fixture = (loaded: boolean) =>
                positionedSelect(<Select items={loaded ? choices : choices.slice(0, 2)} flip />);
            const screen = await render(fixture(false));
            const trigger = page.getByRole('combobox');

            await trigger.click();
            const { list } = getList();

            await expect
                .poll(() => list.getBoundingClientRect().top)
                .toBeGreaterThan(trigger.element().getBoundingClientRect().bottom);
            await screen.rerender(fixture(true));

            await expectAbove(list, trigger.element());
        });

        it('preserves scrollTop when more options load in a flipped list', async ({ onTestFinished }) => {
            const fixture = (loaded: boolean) =>
                positionedSelect(<Select items={loaded ? choices : choices.slice(0, 15)} listMaxHeight="240px" flip />);
            const screen = await render(fixture(false));
            const trigger = page.getByRole('combobox');

            await trigger.click();
            const { list } = getList();

            await expectAbove(list, trigger.element());
            list.scrollTop = 96;
            await expect.poll(() => list.scrollTop).toBe(96);
            await waitForPositioning();
            const originalScrollHeight = list.scrollHeight;
            const setProperty = vi.spyOn(list.style, 'setProperty');
            onTestFinished(() => setProperty.mockRestore());

            await screen.rerender(fixture(true));

            await expect.poll(() => list.scrollHeight).toBeGreaterThan(originalScrollHeight);
            await expect
                .poll(() => setProperty.mock.calls.some(([name]) => name === privateTokens.availableHeight))
                .toBe(true);
            await waitForPositioning();
            expect(list.scrollTop).toBe(96);
        });

        it.each([
            ['flat append', false, false],
            ['virtual append', true, false],
            ['animated content', false, true],
        ] as const)('rechecks natural height of an already capped list on %s', async (_change, virtual, animate) => {
            let top = 16;
            const fixture = (loaded: boolean) =>
                positionedSelect(
                    <Select
                        items={loaded ? choices : choices.slice(0, 2)}
                        renderItem={(item) => <div style={{ height: 64 }}>{item.label}</div>}
                        flip
                        virtual={virtual}
                    />,
                    { top },
                );
            const screen = await render(fixture(false));
            const trigger = page.getByRole('combobox');

            await trigger.click();
            const { list } = getList();
            const popover = list.closest('[data-select-popover]') as HTMLElement;

            // Естественная высота помещается, но padding границы и округление уже сжимают список на 3px.
            top += window.innerHeight - popover.getBoundingClientRect().bottom - 2;
            await screen.rerender(fixture(false));
            await expect.poll(() => list.clientHeight).toBeLessThan(list.scrollHeight);
            expect(list.getBoundingClientRect().top).toBeGreaterThan(trigger.element().getBoundingClientRect().bottom);
            await waitForPositioning();

            if (animate) {
                const content = page.getByText(choices[1].label, { exact: true }).element() as HTMLElement;
                const animation = content.animate([{ height: '64px' }, { height: '240px' }], {
                    duration: 40,
                    fill: 'forwards',
                });
                registerTestCleanup(() => animation.cancel());
            } else {
                await screen.rerender(fixture(true));
            }

            await expectAbove(list, trigger.element());
        });

        it('flips above the field when a tree node expands after opening', async () => {
            await render(
                positionedSelect(
                    <Select
                        items={[{ value: 'parent', label: 'Parent', items: choices.slice(0, 15) }]}
                        treeView
                        flip
                    />,
                ),
            );
            const trigger = page.getByRole('combobox');

            await trigger.click();
            await page.getByRole('treeitem', { name: 'Parent', exact: true }).click();

            const { list } = getList();
            await expectAbove(list, trigger.element());
        });

        it('restores the height limit after a temporary viewport reduction without closing', async ({
            onTestFinished,
        }) => {
            const { innerWidth, innerHeight } = window;
            onTestFinished(() => page.viewport(innerWidth, innerHeight));
            await render(positionedSelect(<Select items={choices} />, { top: 240 }));

            await page.getByRole('combobox').click();
            const { list } = getList();

            await expect.poll(() => list.getBoundingClientRect().bottom).toBeLessThan(window.innerHeight);
            const originalHeight = list.clientHeight;

            await page.viewport(innerWidth, 310);
            await expect.poll(() => list.style.getPropertyValue(privateTokens.availableHeight)).toBe('initial');
            await page.viewport(innerWidth, innerHeight);

            await expect.poll(() => list.clientHeight).toBe(originalHeight);
            expect(list.getBoundingClientRect().bottom).toBeLessThan(window.innerHeight);
        });

        it('limits a flipping list after opening in a viewport too short for either side and then growing', async ({
            onTestFinished,
        }) => {
            const { innerWidth, innerHeight } = window;
            onTestFinished(() => page.viewport(innerWidth, innerHeight));
            await page.viewport(400, 100);
            await render(positionedSelect(<Select items={choices} flip />, { top: 16 }));

            await page.getByRole('combobox').click();
            const { list } = getList();

            await expect.poll(() => list.style.getPropertyValue(privateTokens.availableHeight)).toBe('initial');
            await page.viewport(innerWidth, innerHeight);

            await expect.poll(() => list.clientHeight).toBeLessThan(window.innerHeight);
            expect(list.getBoundingClientRect().bottom).toBeLessThan(window.innerHeight);
        });

        it('restores the height limit after scrolling the field to the viewport edge and back', async ({
            onTestFinished,
        }) => {
            onTestFinished(() => window.scrollTo(0, 0));
            await render(
                <div style={{ height: 2000 }}>{positionedSelect(<Select items={choices} />, { top: 900 })}</div>,
            );
            window.scrollTo(0, 640);

            await page.getByRole('combobox').click();
            const { list } = getList();

            await expect.poll(() => list.getBoundingClientRect().bottom).toBeLessThan(window.innerHeight);
            const originalHeight = list.clientHeight;

            window.scrollTo(0, 200);
            await expect.poll(() => list.style.getPropertyValue(privateTokens.availableHeight)).toBe('initial');
            window.scrollTo(0, 640);

            await expect.poll(() => list.clientHeight).toBe(originalHeight);
            expect(list.getBoundingClientRect().bottom).toBeLessThan(window.innerHeight);
        });

        it('preserves scrollTop when a list flips after resizing', async ({ onTestFinished }) => {
            const { innerWidth, innerHeight } = window;
            onTestFinished(() => page.viewport(innerWidth, innerHeight));
            await render(positionedSelect(<Select items={choices} listMaxHeight="240px" flip />, { top: 240 }));
            const trigger = page.getByRole('combobox');

            await trigger.click();
            const { list } = getList();

            await expect.poll(() => list.clientHeight).toBe(240);
            list.scrollTop = 96;
            await expect.poll(() => list.scrollTop).toBe(96);
            await page.viewport(innerWidth, 500);

            await expectAbove(list, trigger.element());
            await waitForPositioning();
            expect(list.scrollTop).toBe(96);
        });

        it('limits a list opened without room after enabling flip without closing', async () => {
            const fixture = (flip: boolean) => positionedSelect(<Select items={choices} flip={flip} />, { bottom: 8 });
            const screen = await render(fixture(false));
            const trigger = page.getByRole('combobox');

            await trigger.click();
            const { list } = getList();
            await expect.poll(() => list.style.getPropertyValue(privateTokens.availableHeight)).toBe('initial');

            await screen.rerender(fixture(true));

            await expect.poll(() => list.style.getPropertyValue(privateTokens.availableHeight)).toMatch(/^\d+px$/);
            await expect
                .poll(() => {
                    const { top, bottom } = list.getBoundingClientRect();
                    return top >= 0 && bottom <= trigger.element().getBoundingClientRect().top;
                })
                .toBe(true);
        });

        it('keeps a growing list below the field when its explicit max-height still fits', async () => {
            const fixture = (loaded: boolean) =>
                positionedSelect(<Select items={loaded ? choices : choices.slice(0, 2)} listMaxHeight="96px" flip />);
            const screen = await render(fixture(false));
            const trigger = page.getByRole('combobox');

            await trigger.click();
            await screen.rerender(fixture(true));

            const { list } = getList();
            await expect.poll(() => list.clientHeight).toBe(96);
            expect(list.getBoundingClientRect().top).toBeGreaterThan(trigger.element().getBoundingClientRect().bottom);
        });

        it('scrolls a nested list within the available space', async () => {
            await render(
                <div style={{ position: 'absolute', bottom: 180, left: 16, width: 240 }}>
                    <Select items={[{ value: 'parent', label: 'Parent', items: choices }]} />
                </div>,
            );

            await page.getByRole('combobox').click();
            await page.getByRole('treeitem', { name: 'Parent' }).click();

            await expectScrollableList();
        });

        it('resizes both lists independently when a Select in beforeList is open', async ({ onTestFinished }) => {
            const { innerWidth, innerHeight } = window;
            onTestFinished(() => page.viewport(innerWidth, innerHeight));
            const innerChoices = choices.map(({ value }) => ({ value, label: `Inner ${value}` }));
            await render(
                <Select
                    items={choices}
                    beforeList={<Select items={innerChoices} />}
                    afterList={<div style={{ height: 60 }}>Footer</div>}
                />,
            );

            await page.getByRole('combobox').click();
            await page.getByRole('combobox').last().click();

            const { list } = getList();
            const { list: innerList } = getList('Inner 0');
            const footer = page.getByText('Footer').element();
            const initialHeight = list.clientHeight;

            await page.viewport(innerWidth, 550);

            await expect.poll(() => footer.getBoundingClientRect().bottom).toBeLessThan(window.innerHeight);
            expect(list.clientHeight).toBeLessThan(initialHeight);
            expect(innerList.clientHeight).toBeGreaterThan(list.clientHeight);
            expect(innerList.getBoundingClientRect().bottom).toBeLessThan(window.innerHeight);
        });

        describe.each([
            ['flat', false],
            ['tree', true],
        ] as const)('virtual %s list', (_kind, treeView) => {
            it('preserves manual scroll after keyboard navigation when more options load', async () => {
                const screen = await render(<Select items={choices.slice(0, 15)} virtual treeView={treeView} />);
                await page.getByRole('combobox').click();
                await userEvent.keyboard('{ArrowDown}');

                const { list } = getList();
                list.scrollTop = list.scrollHeight;
                await expect.element(page.getByRole('treeitem', { name: 'Option 14' })).toBeVisible();
                const { scrollTop, scrollHeight } = list;

                await screen.rerender(<Select items={choices} virtual treeView={treeView} />);

                await expect.poll(() => list.scrollHeight).toBeGreaterThan(scrollHeight);
                expect(list.scrollTop).toBe(scrollTop);
            });

            it.each(['100%', 'auto'])('fits the available height when a CSS variable resolves to %s', async (limit) => {
                await render(
                    <div style={{ '--list-limit': limit } as React.CSSProperties}>
                        <Select items={choices} virtual treeView={treeView} listMaxHeight="var(--list-limit)" />
                    </div>,
                );

                await page.getByRole('combobox').click();

                await expectScrollableList();
            });

            it('shows the focused option before committing a keyboard selection in a short list', async () => {
                const onChange = vi.fn();
                await render(
                    <div style={{ position: 'absolute', bottom: 100, left: 16, width: 240 }}>
                        <Select items={choices.slice(0, 6)} virtual treeView={treeView} onChange={onChange} />
                    </div>,
                );
                const trigger = page.getByRole('combobox');
                await trigger.click();
                const { list } = getList();

                await userEvent.keyboard(treeView ? '{ArrowDown>6/}' : '{ArrowDown}{End}');

                const last = page.getByRole('treeitem', { name: 'Option 5' });
                await expect.element(last).toBeVisible();
                await expect
                    .poll(() => last.element().getBoundingClientRect().bottom)
                    .toBeLessThanOrEqual(list.getBoundingClientRect().bottom);
                if (!treeView) {
                    await expect.element(trigger).toHaveAttribute('aria-activedescendant', last.element().id);
                }

                await userEvent.keyboard('{Enter}');

                expect(onChange).toHaveBeenCalledExactlyOnceWith('5', expect.objectContaining(choices[5]));
            });

            it.each([
                ['50vh', window.innerHeight / 2],
                [160, 160],
                [undefined, 320],
            ] as const)('applies listMaxHeight=%s', async (listMaxHeight, expectedHeight) => {
                await render(<Select items={choices} virtual treeView={treeView} listMaxHeight={listMaxHeight} />);

                await page.getByRole('combobox').click();

                const { list } = getList();

                await expect.poll(() => list.clientHeight).toBe(expectedHeight);
            });
        });

        it('limits tree height in rem for a numeric listMaxHeight', async () => {
            await render(<Select items={choices} treeView listMaxHeight={10} />);

            await page.getByRole('combobox').click();

            const { list } = getList();
            const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);

            await expect.poll(() => list.clientHeight).toBe(10 * rem);
        });

        it.each(['auto', '100%'])('respects the available height with listMaxHeight=%s', async (listMaxHeight) => {
            await render(<Select items={choices} listMaxHeight={listMaxHeight} />);

            await page.getByRole('combobox').click();

            await expectScrollableList();
        });

        it('scrolls above the field when flip finds room for the list and afterList there', async () => {
            await render(
                <div style={{ position: 'absolute', bottom: 8, left: 16, width: 240 }}>
                    <Select items={choices} flip afterList={<div style={{ height: 70 }}>Footer</div>} />
                </div>,
            );
            const trigger = page.getByRole('combobox');

            await trigger.click();

            const footer = page.getByText('Footer').element();
            await expect
                .poll(() => footer.getBoundingClientRect().bottom)
                .toBeLessThan(trigger.element().getBoundingClientRect().top);
            await expectScrollableList();
        });

        it('keeps options reachable with flip when afterList leaves too little room on either side', async ({
            onTestFinished,
        }) => {
            const { innerWidth, innerHeight } = window;
            onTestFinished(() => page.viewport(innerWidth, innerHeight));
            await page.viewport(400, 200);
            const onChange = vi.fn();
            await render(
                <div style={{ position: 'absolute', top: 70, left: 16, width: 240 }}>
                    <Select items={choices} flip afterList={<div style={{ height: 70 }} />} onChange={onChange} />
                </div>,
            );

            await page.getByRole('combobox').click();

            const { list, firstOption } = getList();

            await expect.poll(() => list.clientHeight).toBeGreaterThanOrEqual(firstOption.clientHeight);
            await page.getByRole('treeitem', { name: 'Option 5' }).click();

            expect(onChange).toHaveBeenCalledExactlyOnceWith('5', expect.objectContaining(choices[5]));
        });

        it('recalculates the height after closing an overflowing list and reopening with more space', async () => {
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
