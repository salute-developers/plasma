import React, { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { expectTypeOf } from 'expect-type';
import { TagsInput } from 'src/examples/components/_beta/TagsInput/TagsInput';
import type { TagsInputProps } from 'src/examples/components/_beta/TagsInput/TagsInput';

import { inputClasses } from '../../Input';

const getInput = () => page.getByRole('textbox', { name: 'Поле', exact: true });
const getChip = (label: string) => page.getByRole('button', { name: `Удалить ${label}`, exact: true });
const items = [
    { value: 'first-id', label: 'Первый' },
    { value: 'second-id', label: 'Второй' },
    { value: 'third-id', label: 'Третий' },
];
const labelAppearances = {
    outer: 'DefaultLabelOuter',
    inner: 'DefaultLabelInner',
    none: 'DefaultLabelNone',
} as const;

const ControlledChips = ({ chips, ...rest }: TagsInputProps) => {
    const [value, setValue] = useState(chips?.value ?? items);
    return (
        <TagsInput
            label={{ value: 'Поле' }}
            {...rest}
            chips={{
                ...chips,
                value,
                onRemove: (id) => {
                    chips?.onRemove?.(id);
                    setValue((previous) => previous.filter((item) => item.value !== id));
                },
            }}
        />
    );
};

describe('TagsInput', () => {
    describe('appearance', () => {
        it('restricts structure props through appearance', () => {
            expectTypeOf<TagsInputProps>({
                appearance: 'DefaultLabelOuter',
                validationState: 'success',
                size: 'xs',
                hint: { value: 'Подсказка', targetPlacement: 'outer' },
            });
            expectTypeOf<TagsInputProps>({
                appearance: 'DefaultLabelInner',
                size: 'm',
                hint: { value: 'Подсказка', targetPlacement: 'inner' },
            });

            // @ts-expect-error В конфигурации DefaultLabelInner нет размера xs.
            expectTypeOf<TagsInputProps>({ appearance: 'DefaultLabelInner', size: 'xs' });
            // @ts-expect-error В конфигурации DefaultLabelOuter нет внутреннего положения hint.
            expectTypeOf<TagsInputProps>({
                appearance: 'DefaultLabelOuter',
                hint: { value: 'Подсказка', targetPlacement: 'inner' },
            });
            expectTypeOf<TagsInputProps>({
                appearance: 'DefaultLabelOuter',
                // @ts-expect-error Положение label вычисляется движком из appearance.
                label: { value: 'Поле', placement: 'inner' },
            });
            expectTypeOf<TagsInputProps>({
                // @ts-expect-error Используется hasRequiredIndicator.
                requiredIndicator: true,
            });
        });

        it.each([
            ['DefaultLabelOuter', 'outer'],
            ['DefaultLabelInner', 'inner'],
            ['DefaultLabelNone', undefined],
            ['ClearLabelOuter', 'outer'],
            ['ClearLabelInner', 'inner'],
            ['ClearLabelNone', undefined],
        ] as const)('переключает положение label через %s', async (appearance, placement) => {
            const result = await render(
                <TagsInput appearance="DefaultLabelOuter" label={{ value: 'Поле' }} chips={{ value: items }} />,
            );

            await result.rerender(
                <TagsInput appearance={appearance} label={{ value: 'Поле' }} chips={{ value: items }} />,
            );
            const root = document.querySelector<HTMLElement>(`.${inputClasses.inputRoot}`)!;

            expect(root.dataset.labelPlacement).toBe(placement);
            expect(document.querySelectorAll(`.${inputClasses.inputChip}`)).toHaveLength(3);
        });

        it.each(['DefaultLabelNone', 'ClearLabelNone'] as const)(
            'uses the inner hint by default for %s',
            async (appearance) => {
                await render(
                    <TagsInput appearance={appearance} label={{ value: 'Поле' }} hint={{ value: 'Подсказка' }} />,
                );
                const root = document.querySelector<HTMLElement>(`.${inputClasses.inputRoot}`)!;

                expect(root.dataset.hasInnerHint).toBe('true');
                expect(root.hasAttribute('data-has-outer-hint')).toBe(false);
            },
        );
    });

    it('keeps the hint target usable', async () => {
        await render(<TagsInput label={{ value: 'Поле' }} hint={{ value: 'Подсказка' }} />);
        const target = page.getByRole('button', { name: 'Подсказка' });
        const rect = target.element().getBoundingClientRect();

        expect(rect.width).toBeGreaterThan(0);
        expect(rect.height).toBeGreaterThan(0);
    });

    describe('onChange', () => {
        it('keeps the native text value independent from the chip list', async () => {
            const onChange = vi.fn();
            const Controlled = () => {
                const [value, setValue] = useState('');
                return (
                    <TagsInput
                        label={{ value: 'Поле' }}
                        value={value}
                        onChange={(event) => {
                            onChange(event.currentTarget.value, event.currentTarget);
                            setValue(event.currentTarget.value);
                        }}
                        chips={{ value: items }}
                    />
                );
            };
            await render(<Controlled />);

            await getInput().fill('Новый текст');

            await expect.element(getInput()).toHaveValue('Новый текст');
            expect(onChange).toHaveBeenCalledExactlyOnceWith('Новый текст', getInput().element());
            expect(document.querySelectorAll(`.${inputClasses.inputChip}`)).toHaveLength(3);
        });

        it.each([false, true])(
            'preserves every character during fast controlled typing (singleLine=%s)',
            async (singleLine) => {
                const Controlled = () => {
                    const [value, setValue] = useState('');
                    return (
                        <TagsInput
                            label={{ value: 'Поле' }}
                            singleLine={singleLine}
                            value={value}
                            onChange={(event) => setValue(event.currentTarget.value)}
                            chips={{ value: items }}
                        />
                    );
                };
                await render(<Controlled />);

                await getInput().click();
                await userEvent.keyboard('abcdefghijklmnopqrstuvwxyz');

                await expect.element(getInput()).toHaveValue('abcdefghijklmnopqrstuvwxyz');
            },
        );

        it('supports an uncontrolled value and forwards keyboard events to the consumer', async () => {
            const onKeyDown = vi.fn();
            await render(
                <TagsInput
                    label={{ value: 'Поле' }}
                    defaultValue="Текст"
                    onKeyDown={onKeyDown}
                    chips={{ value: items }}
                />,
            );

            await getInput().click();
            await userEvent.keyboard('{Enter}');

            expect(onKeyDown).toHaveBeenCalledWith(expect.objectContaining({ key: 'Enter' }));
            await expect.element(getInput()).toHaveValue('Текст');
            expect(document.querySelectorAll(`.${inputClasses.inputChip}`)).toHaveLength(3);
        });
    });

    describe('scrollable content', () => {
        it.each([
            [120, '120px'],
            ['8rem', '128px'],
        ] as const)('applies maxHeight=%s to the chips and input viewport', async (maxHeight, expected) => {
            const result = await render(
                <TagsInput label={{ value: 'Поле' }} chips={{ value: items }} maxHeight={maxHeight} />,
            );
            const viewport = document.querySelector<HTMLElement>(`.${inputClasses.inputViewport}`)!;

            expect(getComputedStyle(viewport).maxHeight).toBe(expected);
            expect(getComputedStyle(viewport).overflowY).toBe('auto');

            await result.rerender(<TagsInput label={{ value: 'Поле' }} chips={{ value: items }} />);

            expect(getComputedStyle(viewport).maxHeight).toBe('none');
            expect(getComputedStyle(viewport).overflowY).toBe('visible');
        });
    });

    describe('singleLine', () => {
        const getVisibleChipCount = () => document.querySelectorAll(`.${inputClasses.inputChip}`).length;
        const getCollapsedCounter = () =>
            document.querySelector<HTMLElement>(`.${inputClasses.inputCollapsedChipCounter}`)!;

        it.each([240, 320, 480])(
            'collapses overflowing chips and restores them when width increases from %s',
            async (initialWidth) => {
                const values = [
                    ...items,
                    { value: 'fourth-id', label: 'Четвёртый' },
                    { value: 'fifth-id', label: 'Пятый' },
                ];
                const renderField = (width: number) => (
                    <TagsInput
                        label={{ value: 'Поле' }}
                        singleLine
                        rootProps={{ style: { width } }}
                        chips={{ value: values, maxWidth: 80, onRemove: () => {} }}
                    />
                );
                const result = await render(renderField(initialWidth));

                await expect.poll(getVisibleChipCount).toBeLessThan(values.length);
                const visibleCount = getVisibleChipCount();
                expect(visibleCount).toBeGreaterThan(0);
                expect(getCollapsedCounter().textContent).toBe(`+${values.length - visibleCount}`);
                expect(getCollapsedCounter().dataset.hidden).toBeUndefined();
                const counterRect = getCollapsedCounter().getBoundingClientRect();
                const chipsRect = document
                    .querySelector<HTMLElement>(`.${inputClasses.inputChips}`)!
                    .getBoundingClientRect();
                const viewportRect = document
                    .querySelector<HTMLElement>(`.${inputClasses.inputViewport}`)!
                    .getBoundingClientRect();
                expect(counterRect.right).toBeLessThanOrEqual(chipsRect.right);
                expect(counterRect.right).toBeLessThanOrEqual(viewportRect.right);

                await result.rerender(renderField(800));

                await expect.poll(getVisibleChipCount).toBe(values.length);
                expect(getCollapsedCounter().dataset.hidden).toBe('true');
            },
        );

        it('limits the chips area through containerMaxWidth', async () => {
            const values = [
                ...items,
                { value: 'fourth-id', label: 'Четвёртый' },
                { value: 'fifth-id', label: 'Пятый' },
            ];
            const renderField = (containerMaxWidth: number) => (
                <TagsInput
                    label={{ value: 'Поле' }}
                    singleLine
                    rootProps={{ style: { width: 600 } }}
                    chips={{ value: values, maxWidth: 80, containerMaxWidth, onRemove: () => {} }}
                />
            );
            const result = await render(renderField(140));

            await expect.poll(getVisibleChipCount).toBeLessThan(values.length);
            const initialVisibleCount = getVisibleChipCount();
            const chipsContainer = document.querySelector<HTMLElement>(`.${inputClasses.inputChips}`)!;
            expect(getComputedStyle(chipsContainer).maxWidth).toBe('140px');
            expect(chipsContainer.getBoundingClientRect().width).toBeLessThanOrEqual(140);
            expect(getCollapsedCounter().getBoundingClientRect().right).toBeLessThanOrEqual(
                chipsContainer.getBoundingClientRect().right,
            );

            await result.rerender(renderField(400));

            await expect.poll(getVisibleChipCount).toBeGreaterThan(initialVisibleCount);
            expect(getComputedStyle(chipsContainer).maxWidth).toBe('400px');
        });

        it('supports chip maxWidth and a custom collapsed counter', async () => {
            await render(
                <TagsInput
                    label={{ value: 'Поле' }}
                    singleLine
                    rootProps={{ style: { width: 240 } }}
                    chips={{
                        value: items,
                        maxWidth: 56,
                        onRemove: () => {},
                        renderCounter: (count) => <span>Ещё {count}</span>,
                    }}
                />,
            );

            await expect.poll(() => getCollapsedCounter().dataset.hidden).toBeUndefined();
            const visibleCount = getVisibleChipCount();
            expect(getCollapsedCounter().textContent).toBe(`Ещё ${items.length - visibleCount}`);
            const firstChip = document.querySelector<HTMLElement>(`.${inputClasses.inputChip}`)!;
            expect(getComputedStyle(firstChip).maxWidth).toBe('56px');
        });

        it('reserves affix widths when allocating space for chips', async () => {
            await render(
                <TagsInput
                    label={{ value: 'Поле' }}
                    singleLine
                    textBefore="Префикс"
                    textAfter="Суффикс"
                    rootProps={{ style: { width: 320 } }}
                    chips={{ value: items, maxWidth: 80, onRemove: () => {} }}
                />,
            );
            const inputContainer = document.querySelector<HTMLElement>(`.${inputClasses.inputContainer}`)!;
            const input = document.querySelector<HTMLInputElement>(`.${inputClasses.inputControl}`)!;

            expect(inputContainer.getBoundingClientRect().width).toBeGreaterThan(0);
            await expect.poll(() => input.getBoundingClientRect().width).toBeGreaterThan(0);
        });

        it('converges when the custom counter width is not monotonic', async () => {
            await render(
                <TagsInput
                    label={{ value: 'Поле' }}
                    singleLine
                    rootProps={{ style: { width: 320 } }}
                    chips={{
                        value: [...items, { value: 'fourth-id', label: 'Четвёртый' }],
                        maxWidth: 80,
                        onRemove: () => {},
                        renderCounter: (count) => (
                            <span style={{ display: 'inline-block', width: count === 2 ? 100 : 40 }}>{count}</span>
                        ),
                    }}
                />,
            );
            const counter = getCollapsedCounter();
            const visibleCount = getVisibleChipCount();
            const chipsRect = document
                .querySelector<HTMLElement>(`.${inputClasses.inputChips}`)!
                .getBoundingClientRect();

            expect(counter.getBoundingClientRect().right).toBeLessThanOrEqual(chipsRect.right);
            await new Promise((resolve) => setTimeout(resolve, 100));
            expect(getVisibleChipCount()).toBe(visibleCount);
            expect(counter.textContent).toBe(`${4 - visibleCount}`);
        });

        it('treats containerMaxWidth=none as unlimited', async () => {
            await render(
                <TagsInput
                    label={{ value: 'Поле' }}
                    singleLine
                    rootProps={{ style: { width: 600 } }}
                    chips={{ value: items, maxWidth: 80, containerMaxWidth: 'none', onRemove: () => {} }}
                />,
            );

            await expect.poll(getVisibleChipCount).toBe(items.length);
            expect(getCollapsedCounter().dataset.hidden).toBe('true');
        });

        it('keeps keyboard navigation within visible chips', async () => {
            await render(
                <TagsInput
                    label={{ value: 'Поле' }}
                    singleLine
                    rootProps={{ style: { width: 240 } }}
                    chips={{ value: items, maxWidth: 64, onRemove: () => {} }}
                />,
            );

            await expect.poll(getVisibleChipCount).toBeLessThan(items.length);
            await getInput().click();
            await userEvent.keyboard('{Backspace}');

            const removeButtons = document.querySelectorAll<HTMLButtonElement>(`.${inputClasses.inputChipRemove}`);
            expect(removeButtons.length).toBeGreaterThan(0);
            expect(document.activeElement).toBe(removeButtons[removeButtons.length - 1]);

            await userEvent.keyboard('{ArrowRight}');
            await expect.element(getInput()).toHaveFocus();
        });
    });

    describe('chips', () => {
        it('renders labels and passes stable values to onRemove', async () => {
            const onRemove = vi.fn();
            await render(<TagsInput label={{ value: 'Поле' }} chips={{ value: items, onRemove }} />);

            await getChip('Второй').click();

            expect(onRemove).toHaveBeenCalledExactlyOnceWith('second-id');
            await expect.element(getChip('Второй')).toBeInTheDocument();
            expect(document.body.textContent).not.toContain('second-id');
        });

        it('distinguishes chips with the same label', async () => {
            const onRemove = vi.fn();
            await render(
                <TagsInput
                    label={{ value: 'Поле' }}
                    chips={{
                        value: [
                            { value: 'a', label: 'Одинаковый' },
                            { value: 'b', label: 'Одинаковый' },
                        ],
                        onRemove,
                    }}
                />,
            );

            await getChip('Одинаковый').nth(1).click();

            expect(onRemove).toHaveBeenCalledExactlyOnceWith('b');
            expect(getChip('Одинаковый').elements()).toHaveLength(2);
        });

        it('keeps the focused chip when its label changes', async () => {
            const onRemove = vi.fn();
            const result = await render(<TagsInput label={{ value: 'Поле' }} chips={{ value: items, onRemove }} />);
            const button = getChip('Второй').element();
            button.focus();

            await result.rerender(
                <TagsInput
                    label={{ value: 'Поле' }}
                    chips={{
                        value: items.map((item) =>
                            item.value === 'second-id' ? { ...item, label: 'Переименован' } : item,
                        ),
                        onRemove,
                    }}
                />,
            );

            expect(getChip('Переименован').element()).toBe(button);
            await expect.element(getChip('Переименован')).toHaveFocus();
            await userEvent.keyboard('{Delete}');
            expect(onRemove).toHaveBeenCalledExactlyOnceWith('second-id');
        });

        it('renders nonremovable chips without intercepting Backspace', async () => {
            await render(<TagsInput label={{ value: 'Поле' }} chips={{ value: items }} />);

            await getInput().click();
            await userEvent.keyboard('{Backspace}{ArrowLeft}');

            await expect.element(getInput()).toHaveFocus();
            expect(document.querySelectorAll(`.${inputClasses.inputChip} button`)).toHaveLength(0);
            await expect.element(page.getByText('Первый', { exact: true })).toBeInTheDocument();
        });

        it('removes only through the close icon by default', async () => {
            const onRemove = vi.fn();
            await render(<TagsInput label={{ value: 'Поле' }} chips={{ value: items, onRemove }} />);

            await page.getByText('Первый', { exact: true }).click();
            expect(onRemove).not.toHaveBeenCalled();
            await getChip('Первый').click();

            expect(onRemove).toHaveBeenCalledExactlyOnceWith('first-id');
        });

        it('supports clicking the entire chip', async () => {
            const onRemove = vi.fn();
            await render(<TagsInput label={{ value: 'Поле' }} chips={{ value: items, onRemove, clickArea: 'full' }} />);

            await page.getByText('Первый', { exact: true }).click();

            expect(onRemove).toHaveBeenCalledExactlyOnceWith('first-id');
        });
    });

    describe('keyboard navigation', () => {
        it.each(['close-icon', 'full'] as const)('selects before deleting with Backspace (%s)', async (clickArea) => {
            const onRemove = vi.fn();
            await render(<ControlledChips chips={{ onRemove, clickArea }} />);

            await getInput().click();
            await userEvent.keyboard('{Backspace}');
            await expect.element(getChip('Третий')).toHaveFocus();
            expect(onRemove).not.toHaveBeenCalled();
            await userEvent.keyboard('{Backspace}');

            await expect.element(getChip('Третий')).not.toBeInTheDocument();
            await expect.element(getChip('Второй')).toHaveFocus();
            expect(onRemove).toHaveBeenCalledExactlyOnceWith('third-id');
            await userEvent.keyboard('{Backspace}{Backspace}');
            await expect.element(getInput()).toHaveFocus();
        });

        it('does not submit a form when a chip is removed', async () => {
            const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
            await render(
                <form onSubmit={onSubmit}>
                    <ControlledChips chips={{ clickArea: 'full' }} />
                </form>,
            );

            getChip('Первый').element().focus();
            await userEvent.keyboard('{Enter}');

            await expect.element(getChip('Первый')).not.toBeInTheDocument();
            expect(onSubmit).not.toHaveBeenCalled();
        });
    });

    describe('disabled, readOnly', () => {
        it.each(['disabled', 'readOnly'] as const)('prevents text editing and chip removal when %s', async (state) => {
            const onChange = vi.fn();
            const onRemove = vi.fn();
            await render(
                <TagsInput
                    label={{ value: 'Поле' }}
                    {...{ [state]: true }}
                    defaultValue="Текст"
                    onChange={onChange}
                    chips={{ value: items, onRemove }}
                />,
            );

            await expect.element(getChip('Первый')).toBeDisabled();
            await getChip('Первый').click({ force: true });
            (getInput().element() as HTMLInputElement).focus();
            await userEvent.keyboard('1{Backspace}{Delete}');

            await expect.element(getInput()).toHaveValue('Текст');
            expect(onChange).not.toHaveBeenCalled();
            expect(onRemove).not.toHaveBeenCalled();
        });
    });

    describe('label, indicators and descriptions', () => {
        it.each(['outer', 'inner', 'none'] as const)(
            'supports the common label object with placement=%s',
            async (placement) => {
                await render(
                    <TagsInput
                        appearance={labelAppearances[placement]}
                        label={{ value: 'Поле' }}
                        caption="Описание"
                        counter="1 / 10"
                        chips={{ value: items }}
                    />,
                );

                await expect.element(getInput()).toHaveAccessibleName('Поле');
                await expect.element(getInput()).toHaveAccessibleDescription('Описание 1 / 10');
                if (placement === 'none') expect(document.querySelector(`.${inputClasses.inputLabel}`)).toBeNull();
            },
        );

        it('preserves an explicit accessible name for a hidden label', async () => {
            await render(
                <TagsInput
                    appearance="DefaultLabelNone"
                    label={{ value: 'Скрытая подпись' }}
                    aria-label="Другое имя"
                />,
            );
            await expect.element(page.getByRole('textbox', { name: 'Другое имя' })).toBeInTheDocument();
        });

        it('prioritizes hasRequiredIndicator and restores optionalText when it is removed', async () => {
            const result = await render(
                <TagsInput label={{ value: 'Поле' }} hasRequiredIndicator optionalText="Необязательно" />,
            );
            await expect.element(getInput()).toHaveAttribute('aria-required', 'true');
            expect(document.querySelector('[data-kind="optional"]')).toBeNull();

            await result.rerender(
                <TagsInput label={{ value: 'Поле' }} hasRequiredIndicator={false} optionalText="Необязательно" />,
            );

            await expect.element(getInput()).not.toHaveAttribute('aria-required');
            await expect.element(page.getByText('Необязательно')).toBeInTheDocument();
        });
    });

    describe('placeholder and hint', () => {
        it.each([false, true])('supports hidePlaceholderOnChips=%s', async (hidePlaceholderOnChips) => {
            await render(
                <TagsInput
                    label={{ value: 'Поле' }}
                    placeholder="Введите значение"
                    hidePlaceholderOnChips={hidePlaceholderOnChips}
                    chips={{ value: items }}
                />,
            );
            await expect
                .element(getInput())
                .toHaveAttribute('placeholder', hidePlaceholderOnChips ? '' : 'Введите значение');
        });

        it('restores the placeholder and native focus after the last chip is removed', async () => {
            await render(
                <ControlledChips
                    placeholder="Введите значение"
                    hidePlaceholderOnChips
                    chips={{ value: items.slice(0, 1) }}
                />,
            );

            await getChip('Первый').click();

            await expect.element(getInput()).toHaveFocus();
            await expect.element(getInput()).toHaveAttribute('placeholder', 'Введите значение');
        });

        it('keeps the hint available in readOnly mode', async () => {
            await render(
                <TagsInput
                    label={{ value: 'Поле' }}
                    readOnly
                    hint={{ value: 'Подсказка', trigger: 'click' }}
                    chips={{ value: items }}
                />,
            );

            await page.getByRole('button', { name: 'Подсказка' }).click();

            await expect.element(page.getByRole('tooltip')).toHaveTextContent('Подсказка');
        });
    });

    describe('ref and native attributes', () => {
        it('forwards native and root refs separately', async () => {
            const ref = createRef<HTMLInputElement>();
            const rootRef = createRef<HTMLDivElement>();
            const result = await render(
                <TagsInput
                    ref={ref}
                    rootProps={{ ref: rootRef, 'aria-label': 'Контейнер' }}
                    label={{ value: 'Поле' }}
                    name="tags-text"
                    className="native-class"
                    chips={{ value: items }}
                />,
            );

            expect(ref.current).toBe(getInput().element());
            expect(ref.current?.name).toBe('tags-text');
            expect(ref.current?.classList.contains('native-class')).toBe(true);
            expect(rootRef.current?.getAttribute('aria-label')).toBe('Контейнер');
            expect(ref.current?.hasAttribute('label')).toBe(false);
            expect(ref.current?.hasAttribute('chips')).toBe(false);

            await result.unmount();
            expect(ref.current).toBeNull();
            expect(rootRef.current).toBeNull();
        });
    });
});
