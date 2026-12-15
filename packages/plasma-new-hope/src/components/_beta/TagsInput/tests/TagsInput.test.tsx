import React, { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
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

    describe('affixes', () => {
        it('does not expose or render textBefore and textAfter', async () => {
            const affixes = { textBefore: 'До', textAfter: 'После' };
            await render(<TagsInput label={{ value: 'Поле' }} {...affixes} />);

            expect(document.body.textContent).not.toContain('До');
            expect(document.body.textContent).not.toContain('После');
        });
    });

    describe('maxHeight', () => {
        it('scrolls only the viewport and keeps the field and divider fixed', async () => {
            const scrollableItems = Array.from({ length: 12 }, (_, index) => ({
                value: `id-${index}`,
                label: `Чип ${index}`,
            }));
            await render(
                <TagsInput
                    appearance="ClearLabelOuter"
                    label={{ value: 'Поле' }}
                    maxHeight={80}
                    contentAfter={<span>X</span>}
                    rootProps={{ style: { width: 320 } }}
                    chips={{ value: scrollableItems }}
                />,
            );

            const field = document.querySelector<HTMLElement>('[data-input-part="field"]')!;
            const viewport = document.querySelector<HTMLElement>('[data-input-part="viewport"]')!;
            const contentAfter = document.querySelector<HTMLElement>('[data-input-part="content-right"]')!;
            const contentAfterTop = contentAfter.getBoundingClientRect().top;

            expect(viewport.scrollHeight).toBeGreaterThan(viewport.clientHeight);
            expect(field.scrollHeight).toBe(field.clientHeight);
            expect(getComputedStyle(field, '::after').bottom).toBe('0px');
            expect(getComputedStyle(viewport).overflowY).toBe('auto');
            expect(getComputedStyle(viewport, '::-webkit-scrollbar-track').marginTop).toBe('12px');
            expect(getComputedStyle(viewport, '::-webkit-scrollbar-track').marginBottom).toBe('12px');
            expect(getComputedStyle(viewport, '::-webkit-scrollbar-thumb').borderTopWidth).toBe('0px');
            expect(document.querySelector('[data-input-part="scrollbar"]')).toBeNull();

            viewport.scrollTop = viewport.scrollHeight;
            viewport.dispatchEvent(new Event('scroll'));

            expect(viewport.scrollTop).toBeGreaterThan(0);
            expect(field.scrollTop).toBe(0);
            expect(contentAfter.getBoundingClientRect().top).toBe(contentAfterTop);
        });
    });

    describe('inner label input row', () => {
        it.each([undefined, 64])(
            'opens a row on keyboard focus and collapses it on blur (maxHeight=%s)',
            async (maxHeight) => {
                await render(
                    <>
                        <button type="button">До поля</button>
                        <TagsInput
                            appearance="DefaultLabelInner"
                            label={{ value: 'Поле' }}
                            maxHeight={maxHeight}
                            rootProps={{ style: { width: 160 } }}
                            chips={{ value: [{ value: 'long', label: 'Длинный чип на всю ширину поля' }] }}
                        />
                        <button type="button">После поля</button>
                    </>,
                );
                const input = getInput().element() as HTMLInputElement;
                const container = input.closest('[data-input-part="input-container"]')!;
                const field = input.closest('[data-input-part="field"]')!;
                const viewport = input.closest('[data-input-part="viewport"]')!;
                const chip = field.querySelector(`.${inputClasses.inputChip}`)!;
                const idleHeight = field.getBoundingClientRect().height;

                await page.getByRole('button', { name: 'До поля' }).click();
                await userEvent.tab();

                await expect.element(getInput()).toHaveFocus();
                expect(container.getBoundingClientRect().top).toBeGreaterThan(chip.getBoundingClientRect().bottom);
                expect(container.getBoundingClientRect().height).toBe(chip.getBoundingClientRect().height);
                expect(field.getBoundingClientRect().height).toBeGreaterThan(idleHeight);
                await expect
                    .poll(
                        () =>
                            input.getBoundingClientRect().bottom <=
                            viewport.getBoundingClientRect().top + viewport.clientTop + viewport.clientHeight,
                    )
                    .toBe(true);

                await userEvent.tab();

                await expect.element(page.getByRole('button', { name: 'После поля' })).toHaveFocus();
                expect(field.getBoundingClientRect().height).toBe(idleHeight);
            },
        );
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

    describe('singleLine', () => {
        const getVisibleChipCount = () => document.querySelectorAll(`.${inputClasses.inputChip}`).length;
        const getCollapsedCounter = () =>
            document.querySelector<HTMLElement>(`.${inputClasses.inputCollapsedChipCounter}`)!;

        it('renders a custom collapsed counter', async () => {
            await render(
                <TagsInput
                    label={{ value: 'Поле' }}
                    singleLine
                    rootProps={{ style: { width: 240 } }}
                    chips={{
                        value: items,
                        onRemove: () => {},
                        renderCounter: (count) => <span>Ещё {count}</span>,
                    }}
                />,
            );

            await expect.poll(() => getCollapsedCounter().dataset.hidden).toBeUndefined();
            const visibleCount = getVisibleChipCount();
            expect(getCollapsedCounter().textContent).toBe(`Ещё ${items.length - visibleCount}`);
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

        it('supports custom chips through keyboard navigation and removal', async () => {
            const onRemove = vi.fn();
            await render(
                <ControlledChips
                    chips={{
                        onRemove,
                        renderChip: (chip, index, { focusVisible }) => (
                            <span data-focus-visible={focusVisible || undefined}>{`${index}: ${chip.label}`}</span>
                        ),
                    }}
                />,
            );

            await expect.element(page.getByText('0: Первый', { exact: true })).toBeInTheDocument();

            await getInput().click();
            await userEvent.keyboard('{Backspace}');
            await expect.element(getChip('Третий')).toHaveFocus();
            expect(getChip('Третий').element().dataset.focusVisible).toBe('true');
            expect(page.getByText('2: Третий', { exact: true }).element().dataset.focusVisible).toBe('true');

            await userEvent.keyboard('{ArrowLeft}');
            await expect.element(getChip('Второй')).toHaveFocus();
            expect(page.getByText('1: Второй', { exact: true }).element().dataset.focusVisible).toBe('true');
            expect(page.getByText('2: Третий', { exact: true }).element().dataset.focusVisible).toBeUndefined();
            await userEvent.keyboard('{Backspace}');

            await expect.element(getChip('Третий')).toHaveFocus();
            expect(onRemove).toHaveBeenLastCalledWith('second-id');
            await userEvent.keyboard('{Home}');
            await expect.element(getChip('Первый')).toHaveFocus();
            await userEvent.keyboard('{End}');
            await expect.element(getInput()).toHaveFocus();

            await userEvent.keyboard('{Backspace}{Enter}');
            await expect.element(getChip('Первый')).toHaveFocus();
            expect(onRemove).toHaveBeenLastCalledWith('third-id');
            await userEvent.keyboard('{Delete}');

            await expect.element(getInput()).toHaveFocus();
            expect(onRemove).toHaveBeenLastCalledWith('first-id');
            expect(onRemove).toHaveBeenCalledTimes(3);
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

        it('keeps optional text in the inner label and omits it without a visible label', async () => {
            const result = await render(
                <TagsInput appearance="DefaultLabelInner" label={{ value: 'Поле' }} optionalText="Необязательно" />,
            );
            const optional = document.querySelector('[data-kind="optional"]');

            expect(optional?.parentElement?.classList.contains(inputClasses.inputLabelGroup)).toBe(true);

            await result.rerender(
                <TagsInput appearance="DefaultLabelNone" label={{ value: 'Поле' }} optionalText="Необязательно" />,
            );

            expect(document.querySelector('[data-kind="optional"]')).toBeNull();
        });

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
