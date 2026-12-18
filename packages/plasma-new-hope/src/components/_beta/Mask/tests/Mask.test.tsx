import React, { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { expectTypeOf } from 'expect-type';
import { Mask } from 'src/examples/components/_beta/Mask/Mask';
import type { MaskProps } from 'src/examples/components/_beta/Mask/Mask';
import { Input, inputClasses } from 'src/components/_beta/Input';

const nbsp = (text: string) => text.replace(/ /g, '\u00a0');
const field = () => page.getByRole('textbox', { name: 'Mask', exact: true });
const element = () => field().element() as HTMLInputElement;
const select = (start: number, end = start) => element().setSelectionRange(start, end);
const clipboard = (type: 'paste' | 'copy' | 'cut', text = '') => {
    const data = new DataTransfer();
    data.setData('text/plain', text);
    element().dispatchEvent(new ClipboardEvent(type, { clipboardData: data, bubbles: true, cancelable: true }));
    return data;
};

const Controlled = ({ value: initial = '', onValueChange, ...props }: MaskProps) => {
    const [value, setValue] = useState(initial);
    return (
        <Mask
            aria-label="Mask"
            mask="00 00-00"
            {...props}
            value={value}
            onValueChange={(next) => {
                setValue(next.value);
                onValueChange?.(next);
            }}
        />
    );
};

describe('Mask appearance', () => {
    it('restricts structure props through appearance', () => {
        expectTypeOf<MaskProps>({
            appearance: 'DefaultLabelOuter',
            validationState: 'success',
            size: 'xs',
            hint: { value: 'Подсказка', targetPlacement: 'outer' },
        });
        expectTypeOf<MaskProps>({
            appearance: 'DefaultLabelInner',
            size: 'm',
            hint: { value: 'Подсказка', targetPlacement: 'inner' },
        });

        // @ts-expect-error В конфигурации DefaultLabelInner нет размера xs.
        expectTypeOf<MaskProps>({ appearance: 'DefaultLabelInner', size: 'xs' });
        // @ts-expect-error В конфигурации DefaultLabelOuter нет внутреннего положения hint.
        expectTypeOf<MaskProps>({
            appearance: 'DefaultLabelOuter',
            hint: { value: 'Подсказка', targetPlacement: 'inner' },
        });
        expectTypeOf<MaskProps>({
            appearance: 'DefaultLabelOuter',
            // @ts-expect-error Положение label вычисляется движком из appearance.
            label: { value: 'Mask', placement: 'inner' },
        });
        expectTypeOf<MaskProps>({
            appearance: 'DefaultLabelOuter',
            // @ts-expect-error Свойство view заменено на validationState.
            view: 'error',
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
            <Mask appearance="DefaultLabelOuter" label={{ value: 'Mask' }} mask="00-00" defaultValue="1234" />,
        );

        await result.rerender(<Mask appearance={appearance} label={{ value: 'Mask' }} mask="00-00" />);
        const root = document.querySelector<HTMLElement>(`.${inputClasses.inputRoot}`)!;

        expect(root.dataset.labelPlacement).toBe(placement);
        await expect.element(field()).toHaveValue('12-34');
    });

    it.each(['DefaultLabelNone', 'ClearLabelNone'] as const)(
        'uses the inner hint by default for %s',
        async (appearance) => {
            await render(<Mask appearance={appearance} label={{ value: 'Mask' }} hint={{ value: 'Подсказка' }} />);
            const root = document.querySelector<HTMLElement>(`.${inputClasses.inputRoot}`)!;

            expect(root.dataset.hasInnerHint).toBe('true');
            expect(root.hasAttribute('data-has-outer-hint')).toBe(false);
        },
    );

    it.each([
        ['DefaultLabelOuter', 's'],
        ['DefaultLabelInner', 'm'],
        ['DefaultLabelNone', 'm'],
        ['ClearLabelOuter', 's'],
        ['ClearLabelInner', 'm'],
        ['ClearLabelNone', 'm'],
    ] as const)('computes hint size from %s', async (appearance, hintSize) => {
        await render(<Mask appearance={appearance} label={{ value: 'Mask' }} hint={{ value: 'Подсказка' }} />);
        const root = document.querySelector<HTMLElement>(`.${inputClasses.inputRoot}`)!;

        expect(root.dataset.hintSize).toBe(hintSize);
    });
});

describe('Mask TextField API', () => {
    it('exposes flat indicator props and hides Input-only props', () => {
        expectTypeOf<MaskProps>({ hasRequiredIndicator: true, requiredPlacement: 'left' });
        expectTypeOf<MaskProps>({ hasRequiredIndicator: false, optionalText: 'Необязательно' });
        expectTypeOf<MaskProps>({
            // @ts-expect-error Используется hasRequiredIndicator.
            requiredIndicator: true,
        });
        expectTypeOf<MaskProps>({
            // @ts-expect-error Внутренний API чипов недоступен в Mask.
            chips: { value: [{ value: '1', label: 'Чип' }] },
        });
        expectTypeOf<MaskProps>({
            // @ts-expect-error Внутренний API чипов недоступен в Mask.
            hidePlaceholderOnChips: true,
        });
        expectTypeOf<MaskProps>({
            // @ts-expect-error Индикатор задаётся плоскими required/optional props.
            indicator: { value: 'required' },
        });
    });

    it('prefers the required indicator over optional text without native validation', async () => {
        await render(
            <Mask aria-label="Mask" hasRequiredIndicator requiredPlacement="left" optionalText="Необязательно" />,
        );
        const indicator = document.querySelector<HTMLElement>(`.${inputClasses.inputIndicator}`)!;

        expect(indicator.dataset.kind).toBe('required');
        expect(indicator.dataset.placement).toBe('left');
        expect(element().required).toBe(false);
        await expect.element(field()).toHaveAttribute('aria-required', 'true');
        expect(document.querySelector('[data-kind="optional"]')).toBeNull();
    });

    it('displays optional text and strips Input-only props at runtime', async () => {
        const props = ({
            chips: { value: [{ value: '1', label: 'Чип' }] },
            hidePlaceholderOnChips: true,
            indicator: { value: 'required' },
        } as unknown) as MaskProps;
        await render(<Mask aria-label="Mask" optionalText="Необязательно" {...props} />);

        await expect.element(page.getByText('Необязательно', { exact: true })).toBeVisible();
        expect(document.querySelector(`.${inputClasses.inputChips}`)).toBeNull();
        expect(element().hasAttribute('hideplaceholderonchips')).toBe(false);
        expect(document.querySelector(`.${inputClasses.inputIndicator}`)?.getAttribute('data-kind')).toBe('optional');
    });
});

describe('Mask value and editing', () => {
    it.each([
        { operation: 'typing', key: '9', start: 1, expected: '19 34-56', caret: 3 },
        { operation: 'Backspace', key: '{Backspace}', start: 3, expected: '1_ 34-56', caret: 1 },
        { operation: 'Delete', key: '{Delete}', start: 3, expected: '12 _4-56', caret: 3 },
    ])('preserves the caret after delayed controlled $operation', async ({ key, start, expected, caret }) => {
        const DelayedControlled = () => {
            const [value, setValue] = useState('123456');
            return (
                <>
                    <Mask
                        aria-label="Mask"
                        mask={{ pattern: '00 00-00', visibility: 'always' }}
                        value={value}
                        onValueChange={(next) => setTimeout(() => setValue(next.value), 25)}
                    />
                    <output aria-label="Controlled value">{value}</output>
                </>
            );
        };
        await render(<DelayedControlled />);
        await field().click();
        select(start);
        await userEvent.keyboard(key);
        await expect.element(page.getByLabelText('Controlled value')).toHaveTextContent(expected);
        await expect.element(field()).toHaveValue(nbsp(expected));
        expect(element().selectionStart).toBe(caret);
        expect(element().selectionEnd).toBe(caret);
    });

    it.each([
        [1, 4, '908', '19 08-56', 6],
        [1, 4, '9', '19 _4-56', 3],
        [3, 3, '90', '12 90-56', 6],
        [8, 8, '789', '12 34-56', 8],
        [1, 4, 'invalid', '12 34-56', 1],
    ] as const)(
        'pastes at [%s, %s] without losing the remaining values: %s',
        async (start, end, text, expected, caret) => {
            await render(<Controlled value="123456" />);
            await field().click();
            select(start, end);
            clipboard('paste', text);
            await expect.element(field()).toHaveValue(nbsp(expected));
            expect(element().selectionStart).toBe(caret);
            if (text === 'invalid') {
                expect(element().selectionEnd).toBe(end);
            }
        },
    );

    it('resets the caret on external clearing when zero-guide text does not change', async () => {
        const onValueChange = vi.fn();
        const result = await render(
            <Mask aria-label="Mask" mask={{ pattern: '00-00', guide: '0' }} value="0" onValueChange={onValueChange} />,
        );
        await field().click();
        expect(element().selectionStart).toBe(1);
        await result.rerender(
            <Mask aria-label="Mask" mask={{ pattern: '00-00', guide: '0' }} value="" onValueChange={onValueChange} />,
        );
        expect(element().selectionStart).toBe(0);
        await userEvent.keyboard('9');
        expect(onValueChange).toHaveBeenLastCalledWith({ value: '9', maskedValue: '90-00' });
    });

    it('deletes repeatedly to the beginning while keeping the prefix protected', async () => {
        const onValueChange = vi.fn();
        await render(<Mask aria-label="Mask" mask="+7 00-00" defaultValue="1234" onValueChange={onValueChange} />);
        await field().click();
        await userEvent.keyboard('{Backspace}{Backspace}{Backspace}{Backspace}{Backspace}{Backspace}');
        await expect.element(field()).toHaveValue(nbsp('+7 __-__'));
        expect(element().selectionStart).toBe(3);
        expect(onValueChange).toHaveBeenCalledTimes(4);
        expect(onValueChange).toHaveBeenLastCalledWith({ value: '', maskedValue: nbsp('+7 __-__') });
        clipboard('paste', '12');
        await expect.element(field()).toHaveValue(nbsp('+7 12-__'));
    });

    it('deletes every character during repeated Backspace without losing subsequent characters', async () => {
        await render(<Mask aria-label="Mask" mask="00000 000 000000000000" defaultValue="3010181" />);
        await field().click();

        await userEvent.keyboard('{Backspace}{Backspace}{Backspace}{Backspace}{Backspace}{Backspace}{Backspace}');

        await expect.element(field()).toHaveValue(nbsp('_____ ___ ____________'));
        expect(element().selectionStart).toBe(0);
        expect(element().selectionEnd).toBe(0);
    });

    it('keeps redo after an invalid paste but clears it after a new edit', async () => {
        await render(<Controlled value="123456" />);
        await field().click();
        select(1);
        await userEvent.keyboard('9{Control>}z{/Control}');
        clipboard('paste', 'invalid');
        await userEvent.keyboard('{Control>}y{/Control}');
        await expect.element(field()).toHaveValue(nbsp('19 34-56'));
        await userEvent.keyboard('{Control>}z{/Control}');
        clipboard('paste', '8');
        await userEvent.keyboard('{Control>}y{/Control}');
        await expect.element(field()).toHaveValue(nbsp('18 34-56'));
    });

    it.each(['copy', 'cut'] as const)('respects preventDefault on %s', async (type) => {
        const onValueChange = vi.fn();
        const prevent = (event: React.ClipboardEvent<HTMLInputElement>) => event.preventDefault();
        await render(<Controlled value="123456" onCopy={prevent} onCut={prevent} onValueChange={onValueChange} />);
        await field().click();
        select(1, 4);
        expect(clipboard(type, 'Preserved').getData('text/plain')).toBe('Preserved');
        await expect.element(field()).toHaveValue(nbsp('12 34-56'));
        expect(onValueChange).not.toHaveBeenCalled();
    });

    it('copies and deletes complete Unicode characters in wildcard positions', async () => {
        await render(<Mask aria-label="Mask" mask="****" defaultValue="a😀b" />);
        await field().click();
        select(0, element().value.length);
        expect(clipboard('copy').getData('text/plain')).toBe('a😀b');
        await userEvent.keyboard('{End}{Backspace}{Backspace}');
        await expect.element(field()).toHaveValue('a___');
        expect(element().selectionStart).toBe(1);
    });

    it('does not remove selected values when the pasted clipboard has no text', async () => {
        const onValueChange = vi.fn();
        await render(<Controlled value="123456" onValueChange={onValueChange} />);
        await field().click();
        select(1, 4);
        clipboard('paste');
        await expect.element(field()).toHaveValue(nbsp('12 34-56'));
        expect(element().selectionStart).toBe(1);
        expect(element().selectionEnd).toBe(4);
        expect(onValueChange).not.toHaveBeenCalled();
    });

    it.each(['copy', 'cut'] as const)('does not clear the clipboard on %s without selected values', async (type) => {
        await render(<Controlled value="123456" />);
        await field().click();
        select(1);
        expect(clipboard(type, 'Keep clipboard').getData('text/plain')).toBe('Keep clipboard');
        await expect.element(field()).toHaveValue(nbsp('12 34-56'));
    });

    it('retains backward selection while extending it with Shift', async () => {
        await render(<Controlled value="123456" />);
        await field().click();
        await userEvent.keyboard('{Shift>}{ArrowLeft}{ArrowLeft}{ArrowLeft}{/Shift}');
        expect(element().selectionStart).toBe(5);
        expect(element().selectionEnd).toBe(8);
        expect(element().selectionDirection).toBe('backward');
        expect(clipboard('copy').getData('text/plain')).toBe('56');
    });

    it('restores the previous caret on undo and the resulting caret on redo', async () => {
        await render(<Controlled value="123456" />);
        await field().click();
        select(1);
        await userEvent.keyboard('9');
        expect(element().selectionStart).toBe(3);
        await userEvent.keyboard('{Control>}z{/Control}');
        await expect.element(field()).toHaveValue(nbsp('12 34-56'));
        expect(element().selectionStart).toBe(1);
        await userEvent.keyboard('{Control>}y{/Control}');
        await expect.element(field()).toHaveValue(nbsp('19 34-56'));
        expect(element().selectionStart).toBe(3);
    });

    it('keeps undo history when mask options and definitions are recreated by the parent', async () => {
        const Example = () => {
            const [value, setValue] = useState('123456');
            return (
                <Mask
                    aria-label="Mask"
                    mask={{ pattern: '00 00-00', definitions: { 0: /[0-9]/ } }}
                    value={value}
                    onValueChange={(next) => setValue(next.value)}
                />
            );
        };
        await render(<Example />);
        await field().click();
        select(1);
        await userEvent.keyboard('9');
        expect(element().selectionStart).toBe(3);
        await userEvent.keyboard('{Control>}z{/Control}');
        await expect.element(field()).toHaveValue(nbsp('12 34-56'));
    });

    it('preserves entered values when replacing a numeric prefix', async () => {
        const result = await render(<Mask aria-label="Mask" mask="+7 00-00" defaultValue="1234" />);
        await field().click();
        await result.rerender(<Mask aria-label="Mask" mask="+49 00-00" />);
        await expect.element(field()).toHaveValue(nbsp('+49 12-34'));
    });

    it('preserves empty zero-guide positions when changing guide configuration', async () => {
        const result = await render(
            <Mask aria-label="Mask" mask={{ pattern: '00-00', guide: '0' }} defaultValue="1234" />,
        );
        await field().click();
        select(1);
        await userEvent.keyboard('{Backspace}');
        await expect.element(field()).toHaveValue('02-34');
        await result.rerender(<Mask aria-label="Mask" mask={{ pattern: '00-00', guide: '_' }} />);
        await expect.element(field()).toHaveValue('_2-34');
        expect(element().selectionStart).toBe(0);
    });

    it('maps the caret to the same editable position when changing the prefix', async () => {
        const result = await render(<Mask aria-label="Mask" mask="+7 00-00" defaultValue="1234" />);
        await field().click();
        await userEvent.keyboard('{Home}{ArrowRight}');
        expect(element().selectionStart).toBe(4);
        await result.rerender(<Mask aria-label="Mask" mask="+49 00-00" />);
        await expect.element(field()).toHaveValue(nbsp('+49 12-34'));
        expect(element().selectionStart).toBe(5);
    });

    it('overwrites a full template even when maxLength equals its length', async () => {
        await render(<Controlled maxLength={8} />);
        await field().click();
        await userEvent.keyboard('12');
        await expect.element(field()).toHaveValue(nbsp('12 __-__'));
    });

    it('respects a consumer preventing beforeinput', async () => {
        const onValueChange = vi.fn();
        await render(<Controlled onBeforeInput={(event) => event.preventDefault()} onValueChange={onValueChange} />);
        await field().click();
        await userEvent.keyboard('1');
        expect(onValueChange).not.toHaveBeenCalled();
    });

    it('supports native uncontrolled input, formatting and callback payloads', async () => {
        const onValueChange = vi.fn();
        const onChange = vi.fn((event: React.ChangeEvent<HTMLInputElement>) => {
            expect(event.currentTarget).toBe(element());
            expect(event.target).toBe(element());
            expect(typeof event.preventDefault).toBe('function');
            expect(typeof event.isDefaultPrevented).toBe('function');
        });
        await render(<Mask aria-label="Mask" mask="00 00-00" onChange={onChange} onValueChange={onValueChange} />);
        await expect.element(field()).toHaveValue('');
        await field().click();
        await expect.element(field()).toHaveValue(nbsp('__ __-__'));
        await userEvent.keyboard('123456');
        await expect.element(field()).toHaveValue(nbsp('12 34-56'));
        expect(onChange).toHaveBeenCalledTimes(6);
        expect(onValueChange).toHaveBeenLastCalledWith({ value: nbsp('12 34-56'), maskedValue: nbsp('12 34-56') });
    });

    it('works as a controlled input with visible values', async () => {
        await render(<Controlled />);
        await field().click();
        await userEvent.keyboard('123');
        await expect.element(field()).toHaveValue(nbsp('12 3_-__'));
        await userEvent.keyboard('{Backspace}');
        await expect.element(field()).toHaveValue(nbsp('12 __-__'));
    });

    it('accepts controlled onChange values including the guide', async () => {
        const Example = () => {
            const [value, setValue] = useState('');
            return (
                <Mask aria-label="Mask" mask="00-00" value={value} onChange={(event) => setValue(event.target.value)} />
            );
        };
        await render(<Example />);
        await field().click();
        await userEvent.keyboard('12');
        await expect.element(field()).toHaveValue('12-__');
        expect(element().selectionStart).toBe(3);
    });

    it('restores a controlled value when the consumer rejects an edit', async () => {
        await render(<Mask aria-label="Mask" mask="00-00" value="12" onValueChange={vi.fn()} />);
        await field().click();
        await userEvent.keyboard('9');
        await expect.element(field()).toHaveValue('12-__');
    });

    it('keeps rejected controlled edits out of undo and redo history', async () => {
        const Rejecting = () => {
            const [value, setValue] = useState('12');
            return (
                <Mask
                    aria-label="Mask"
                    mask="00-00"
                    value={value}
                    onValueChange={(next) => {
                        if (!next.value.includes('9')) {
                            setValue(next.value);
                        }
                    }}
                />
            );
        };
        await render(<Rejecting />);
        await field().click();
        await userEvent.keyboard('3');
        await expect.element(field()).toHaveValue('12-3_');
        await userEvent.keyboard('{Control>}z{/Control}');
        await expect.element(field()).toHaveValue('12-__');

        await userEvent.keyboard('9');
        await expect.element(field()).toHaveValue('12-__');
        await userEvent.keyboard('{Control>}y{/Control}');

        await expect.element(field()).toHaveValue('12-3_');
    });

    it('retains the accepted model after rejecting a controlled edit with a zero guide', async () => {
        const onValueChange = vi.fn();
        const Rejecting = () => {
            const [value, setValue] = useState('1');
            return (
                <Mask
                    aria-label="Mask"
                    mask={{ pattern: '0000', guide: '0' }}
                    value={value}
                    onValueChange={(next) => {
                        onValueChange(next);
                        if (!next.value.includes('3')) {
                            setValue(next.maskedValue);
                        }
                    }}
                />
            );
        };
        await render(<Rejecting />);
        await field().click();
        await userEvent.keyboard('2');
        await expect.element(field()).toHaveValue('1200');

        await userEvent.keyboard('3');
        await expect.element(field()).toHaveValue('1200');
        select(0, element().value.length);

        expect(clipboard('copy').getData('text/plain')).toBe('12');
    });

    it('waits for controlled acceptance before moving undo entries', async () => {
        const rejectEmpty = { current: true };
        const ControlledHistory = () => {
            const [value, setValue] = useState('');
            return (
                <Mask
                    aria-label="Mask"
                    mask="00"
                    value={value}
                    onValueChange={(next) => {
                        if (next.value === '' && rejectEmpty.current) {
                            rejectEmpty.current = false;
                            return;
                        }
                        setValue(next.value);
                    }}
                />
            );
        };
        await render(<ControlledHistory />);
        await field().click();
        await userEvent.keyboard('12');
        await expect.element(field()).toHaveValue('12');
        await userEvent.keyboard('{Control>}z{/Control}');
        await expect.element(field()).toHaveValue('1_');

        await userEvent.keyboard('{Control>}z{/Control}');
        await expect.element(field()).toHaveValue('1_');
        await userEvent.keyboard('{Control>}z{/Control}');

        await expect.element(field()).toHaveValue('__');
    });

    it('applies external values without firing change callbacks', async () => {
        const onValueChange = vi.fn();
        const result = await render(<Mask aria-label="Mask" mask="00-00" value="12" onValueChange={onValueChange} />);
        await result.rerender(<Mask aria-label="Mask" mask="00-00" value="3456" onValueChange={onValueChange} />);
        await expect.element(field()).toHaveValue('34-56');
        expect(onValueChange).not.toHaveBeenCalled();
    });

    it('uses defaultValue once and keeps edits after a rerender', async () => {
        const result = await render(<Mask aria-label="Mask" mask="00-00" defaultValue="12" />);
        await field().click();
        await userEvent.keyboard('3');
        await result.rerender(<Mask aria-label="Mask" mask="00-00" defaultValue="99" />);
        await expect.element(field()).toHaveValue('12-3_');
    });

    it('overwrites at the caret and skips separators', async () => {
        await render(<Controlled value="123456" />);
        await field().click();
        select(1);
        await userEvent.keyboard('9');
        await expect.element(field()).toHaveValue(nbsp('19 34-56'));
        expect(element().selectionStart).toBe(3);
    });

    it('backspaces to the left and leaves the suffix in place', async () => {
        await render(<Controlled value="123456" />);
        await field().click();
        select(3);
        await userEvent.keyboard('{Backspace}');
        await expect.element(field()).toHaveValue(nbsp('1_ 34-56'));
        expect(element().selectionStart).toBe(1);
    });

    it('deletes to the right without moving the caret or shifting the suffix', async () => {
        await render(<Controlled value="123456" />);
        await field().click();
        select(1);
        await userEvent.keyboard('{Delete}');
        await expect.element(field()).toHaveValue(nbsp('1_ 34-56'));
        expect(element().selectionStart).toBe(1);
        await userEvent.keyboard('{ArrowRight}{Delete}');
        await expect.element(field()).toHaveValue(nbsp('1_ _4-56'));
        expect(element().selectionStart).toBe(3);
    });

    it('compacts a selected middle range on Delete', async () => {
        await render(<Controlled value="123456" />);
        await field().click();
        select(1, 4);
        await userEvent.keyboard('{Delete}');
        await expect.element(field()).toHaveValue(nbsp('14 56-__'));
    });

    it('supports repeated Delete without moving the caret into the guide', async () => {
        await render(<Controlled value="123456" />);
        await field().click();
        select(1);
        await userEvent.keyboard('{Delete}{Delete}{Delete}{Delete}{Delete}');
        await expect.element(field()).toHaveValue(nbsp('1_ __-__'));
        expect(element().selectionStart).toBe(1);
        expect(element().selectionEnd).toBe(1);
    });

    it('replaces selected data without shifting later values', async () => {
        await render(<Controlled value="123456" />);
        await field().click();
        select(1, 4);
        await userEvent.keyboard('9');
        await expect.element(field()).toHaveValue(nbsp('19 _4-56'));
    });

    it('ignores invalid characters and truncates overflow', async () => {
        await render(<Controlled />);
        await field().click();
        await userEvent.keyboard('a1б23456789');
        await expect.element(field()).toHaveValue(nbsp('12 34-56'));
    });

    it('pastes and copies only entered values across separators', async () => {
        await render(<Controlled />);
        await field().click();
        clipboard('paste', '12 34-56');
        await expect.element(field()).toHaveValue(nbsp('12 34-56'));
        select(0, 8);
        expect(clipboard('copy').getData('text/plain')).toBe('123456');
    });

    it('cuts selected values, compacts the suffix and restores focus', async () => {
        await render(<Controlled value="123456" />);
        await field().click();
        select(1, 4);
        expect(clipboard('cut').getData('text/plain')).toBe('23');
        await expect.element(field()).toHaveValue(nbsp('14 56-__'));
        await expect.element(field()).toHaveFocus();
        expect(element().selectionStart).toBe(1);
    });

    it('respects prevented paste and keydown events', async () => {
        const onValueChange = vi.fn();
        await render(
            <Controlled
                onPaste={(event) => event.preventDefault()}
                onKeyDown={(event) => event.preventDefault()}
                onValueChange={onValueChange}
            />,
        );
        await field().click();
        clipboard('paste', '123');
        await userEvent.keyboard('1{Backspace}');
        expect(onValueChange).not.toHaveBeenCalled();
    });

    it('supports undo and redo without losing the controlled value', async () => {
        await render(<Controlled />);
        await field().click();
        await userEvent.keyboard('12');
        await userEvent.keyboard('{Control>}z{/Control}');
        await expect.element(field()).toHaveValue(nbsp('1_ __-__'));
        await userEvent.keyboard('{Control>}{Shift>}z{/Shift}{/Control}');
        await expect.element(field()).toHaveValue(nbsp('12 __-__'));
    });

    it('reformats fallback input events used by mobile keyboards and autofill', async () => {
        await render(<Controlled />);
        await field().click();
        const target = element();
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(target, '123456');
        target.setSelectionRange(6, 6);
        target.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertReplacementText' }));
        await expect.element(field()).toHaveValue(nbsp('12 34-56'));
    });

    it('handles mobile Backspace across a separator without shifting values', async () => {
        await render(<Controlled value="123456" />);
        await field().click();
        await userEvent.keyboard('{Home}{ArrowRight}{ArrowRight}');
        const target = element();
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(target, '1234-56');
        target.setSelectionRange(2, 2);
        target.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'deleteContentBackward' }));
        await expect.element(field()).toHaveValue(nbsp('1_ 34-56'));
        expect(element().selectionStart).toBe(1);
    });

    it('deletes to the right on mobile input without a keydown event', async () => {
        const onValueChange = vi.fn();
        await render(<Controlled value="123456" onValueChange={onValueChange} />);
        await field().click();
        await userEvent.keyboard('{Home}{ArrowRight}');
        const target = element();
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(target, nbsp('1 34-56'));
        target.setSelectionRange(1, 1);
        target.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'deleteContentForward' }));
        await expect.element(field()).toHaveValue(nbsp('1_ 34-56'));
        expect(element().selectionStart).toBe(1);
        expect(onValueChange).toHaveBeenCalledExactlyOnceWith({
            value: nbsp('1_ 34-56'),
            maskedValue: nbsp('1_ 34-56'),
        });
    });

    it.each(['deleteContentBackward', 'deleteContentForward'])(
        'preserves native deletion ranges in formatter mode for %s',
        async (inputType) => {
            await render(
                <Mask
                    aria-label="Mask"
                    defaultValue="ABCD"
                    mask={{
                        format: ({ value, input, selection }) => {
                            const next =
                                input === undefined
                                    ? value
                                    : value.slice(0, selection.start) + input + value.slice(selection.end);
                            return { value: next, selection: { start: selection.start, end: selection.start } };
                        },
                    }}
                />,
            );
            await field().click();
            select(1, 3);
            const target = element();
            Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(target, 'AD');
            target.setSelectionRange(1, 1);
            target.dispatchEvent(new InputEvent('input', { bubbles: true, inputType }));

            await expect.element(field()).toHaveValue('AD');
        },
    );

    it('accepts Cyrillic keyboard input and preserves the caret', async () => {
        const onValueChange = vi.fn();
        await render(<Mask aria-label="Mask" mask="яя" onValueChange={onValueChange} />);
        await field().click();
        await userEvent.keyboard('ё');
        await expect.element(field()).toHaveValue('ё_');
        expect(onValueChange).toHaveBeenCalledExactlyOnceWith({ value: 'ё', maskedValue: 'ё_' });
        expect(element().selectionStart).toBe(1);
        expect(element().selectionEnd).toBe(1);
    });

    it('keeps IME composition native and formats it once on compositionend', async () => {
        const onValueChange = vi.fn();
        await render(<Mask aria-label="Mask" mask="яяяя" onValueChange={onValueChange} />);
        await field().click();
        const target = element();
        target.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true, data: '' }));
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(target, 'ёж');
        target.setSelectionRange(2, 2);
        const beforeInput = new InputEvent('beforeinput', {
            bubbles: true,
            cancelable: true,
            inputType: 'insertCompositionText',
            data: 'ёж',
        });

        expect(target.dispatchEvent(beforeInput)).toBe(true);
        target.dispatchEvent(
            new InputEvent('input', { bubbles: true, inputType: 'insertCompositionText', data: 'ёж' }),
        );
        expect(target.value).toBe('ёж');
        expect(onValueChange).not.toHaveBeenCalled();

        target.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: 'ёж' }));
        await expect.element(field()).toHaveValue('ёж__');
        target.dispatchEvent(beforeInput);
        target.dispatchEvent(
            new InputEvent('input', { bubbles: true, inputType: 'insertCompositionText', data: 'ёж' }),
        );

        expect(onValueChange).toHaveBeenCalledExactlyOnceWith({ value: 'ёж', maskedValue: 'ёж__' });
    });

    it('works without a mask as a normal input', async () => {
        await render(<Mask aria-label="Mask" />);
        await field().fill('Обычный текст');
        await expect.element(field()).toHaveValue('Обычный текст');
        await userEvent.keyboard('{Backspace}');
        await expect.element(field()).toHaveValue('Обычный текс');
    });

    it('commits plain text on compositionend without a mask', async () => {
        const onValueChange = vi.fn();
        await render(<Mask aria-label="Mask" onValueChange={onValueChange} />);
        await field().click();
        const target = element();
        target.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true, data: '' }));
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(target, 'あ');
        target.setSelectionRange(1, 1);
        target.dispatchEvent(
            new InputEvent('input', { bubbles: true, inputType: 'insertCompositionText', data: 'あ' }),
        );
        expect(target.value).toBe('あ');

        target.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: 'あ' }));
        target.dispatchEvent(
            new InputEvent('input', { bubbles: true, inputType: 'insertCompositionText', data: 'あ' }),
        );

        await expect.element(field()).toHaveValue('あ');
        expect(onValueChange).toHaveBeenCalledExactlyOnceWith({ value: 'あ', maskedValue: 'あ' });
    });

    it('keeps URL callbacks consistent after native whitespace sanitation', async () => {
        const onChange = vi.fn();
        const onValueChange = vi.fn();
        await render(
            <Mask aria-label="Mask" type="url" mask="***" onChange={onChange} onValueChange={onValueChange} />,
        );
        await field().click();
        clipboard('paste', '  a');

        await expect.element(field()).toHaveValue('a__');
        expect(onChange.mock.calls[0][0].currentTarget.value).toBe('a__');
        expect(onValueChange).toHaveBeenCalledExactlyOnceWith({ value: 'a', maskedValue: 'a__' });
    });

    it('supports a custom formatter with string values', async () => {
        await render(
            <Mask
                aria-label="Mask"
                mask={{
                    format: ({ value, input, selection }) => {
                        const current = value;
                        const next =
                            input === undefined
                                ? current
                                : current.slice(0, selection.start) + input + current.slice(selection.end);
                        return {
                            value: next.toUpperCase(),
                            maskedValue: next.toUpperCase(),
                            selection: { start: next.length, end: next.length },
                        };
                    },
                }}
            />,
        );
        await field().click();
        await userEvent.keyboard('abc');
        await expect.element(field()).toHaveValue('ABC');
    });
});

describe('Mask focus, presentation and Input composition', () => {
    it('selects a filled group on double click', async () => {
        await render(<Controlled value="123456" />);
        await field().dblClick({ position: { x: 8, y: 8 } });
        expect(clipboard('copy').getData('text/plain')).toBe('12');
    });

    it('focuses the native input from affixes while preserving content slot behavior', async () => {
        await render(<Controlled textBefore="Before" textAfter="After" />);
        await page.getByText('Before', { exact: true }).click();
        await expect.element(field()).toHaveFocus();
        element().blur();
        await page.getByText('After', { exact: true }).click();
        await expect.element(field()).toHaveFocus();
    });

    it('sizes the input to its content and places textAfter next to it', async () => {
        await render(
            <Mask
                aria-label="Mask"
                mask={{ pattern: '000000', visibility: 'focus' }}
                placeholder="A"
                textAfter="After"
                rootProps={{ style: { width: 320 } }}
            />,
        );
        const after = document.querySelector<HTMLElement>('.sdds-core-input-text-after')!;
        const gap = () => after.getBoundingClientRect().left - element().getBoundingClientRect().right;
        const widthDelta = () => {
            const container = element().parentElement?.parentElement;
            const sizer = container?.querySelector<HTMLElement>(':scope > span[aria-hidden="true"]');
            if (!sizer) {
                return Number.POSITIVE_INFINITY;
            }
            const range = document.createRange();
            range.selectNodeContents(sizer);
            const textWidth = range.getBoundingClientRect().width;
            range.detach();
            expect(getComputedStyle(element()).fontFamily).toBe(getComputedStyle(sizer).fontFamily);
            return Math.abs(element().getBoundingClientRect().width - textWidth);
        };

        await expect.poll(gap).toBeCloseTo(4, 0);
        await expect.poll(widthDelta).toBeLessThan(2);
        const initialLeft = after.getBoundingClientRect().left;

        await field().click();

        await expect.poll(() => after.getBoundingClientRect().left).toBeGreaterThan(initialLeft);
        await expect.poll(gap).toBeCloseTo(4, 0);
        await expect.poll(widthDelta).toBeLessThan(2);
        await userEvent.keyboard('12');
        element().blur();

        await expect.element(field()).toHaveValue('12');
        await expect.poll(gap).toBeCloseTo(4, 0);
        await expect.poll(widthDelta).toBeLessThan(2);
    });

    it('keeps the same native field when removing and adding a mask', async () => {
        const result = await render(<Mask aria-label="Mask" mask="00-00" defaultValue="12" />);
        await field().click();
        const native = element();
        await result.rerender(<Mask aria-label="Mask" />);
        expect(element()).toBe(native);
        await expect.element(field()).toHaveFocus();
        await result.rerender(<Mask aria-label="Mask" mask="000" />);
        expect(element()).toBe(native);
        await expect.element(field()).toHaveValue('12_');
        expect(element().selectionStart).toBe(2);
    });

    it('positions the caret after the last value on focus', async () => {
        await render(<Mask aria-label="Mask" mask="00 00-00" defaultValue="123" />);
        await field().click();
        expect(element().selectionStart).toBe(4);
    });

    it('starts at the first editable position when empty and protects the prefix', async () => {
        await render(<Mask aria-label="Mask" mask="+7 00" />);
        await field().click();
        expect(element().selectionStart).toBe(3);
        await userEvent.keyboard('{Home}{Backspace}');
        expect(element().selectionStart).toBe(3);
        await expect.element(field()).toHaveValue(nbsp('+7 __'));
    });

    it('uses arrows, Home and End to move only across editable values', async () => {
        await render(<Controlled value="123456" />);
        await field().click();
        await userEvent.keyboard('{Home}{ArrowRight}{ArrowRight}');
        expect(element().selectionStart).toBe(3);
        await userEvent.keyboard('{ArrowLeft}');
        expect(element().selectionStart).toBe(1);
        await userEvent.keyboard('{End}');
        expect(element().selectionStart).toBe(8);
    });

    it('does not trap Tab or Shift+Tab', async () => {
        await render(
            <>
                <button type="button">Before</button>
                <Controlled />
                <button type="button">After</button>
            </>,
        );
        await page.getByRole('button', { name: 'Before' }).click();
        await userEvent.keyboard('{Tab}');
        await expect.element(field()).toHaveFocus();
        await userEvent.keyboard('{Tab}');
        await expect.element(page.getByRole('button', { name: 'After' })).toHaveFocus();
        await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
        await expect.element(field()).toHaveFocus();
    });

    it('shows guides on focus and hides the empty guide on blur', async () => {
        await render(<Mask aria-label="Mask" mask="00-00" placeholder="Placeholder" />);
        await expect.element(field()).toHaveValue('');
        await field().click();
        await expect.element(field()).toHaveValue('__-__');
        element().blur();
        await expect.element(field()).toHaveValue('');
    });

    it('can always display the mask or hide it while editing', async () => {
        const result = await render(<Mask aria-label="Mask" mask={{ pattern: '00-00', visibility: 'always' }} />);
        await expect.element(field()).toHaveValue('__-__');
        await result.rerender(
            <Mask aria-label="Mask" mask={{ pattern: '00-00', visibility: 'never' }} defaultValue="" />,
        );
        await field().click();
        await userEvent.keyboard('1');
        await expect.element(field()).toHaveValue('1');
    });

    it('keeps edits and undo history when switching guide visibility', async () => {
        const result = await render(<Controlled mask={{ pattern: '00-00', visibility: 'focus' }} value="1234" />);
        await field().click();
        select(1);
        await userEvent.keyboard('9');
        await expect.element(field()).toHaveValue('19-34');
        await result.rerender(<Controlled mask={{ pattern: '00-00', visibility: 'never' }} />);
        expect(element().selectionStart).toBe(3);
        await userEvent.keyboard('{Control>}z{/Control}');
        await expect.element(field()).toHaveValue('12-34');
        expect(element().selectionStart).toBe(1);
    });

    it('renders a full guide and keeps mask configuration off the native input', async () => {
        await render(
            <Mask aria-label="Mask" mask={{ pattern: '00/00/0000', guide: 'DD/MM/YYYY', visibility: 'always' }} />,
        );
        await expect.element(field()).toHaveValue('DD/MM/YYYY');
        await field().click();
        await userEvent.keyboard('12');
        await expect.element(field()).toHaveValue('12/MM/YYYY');
        for (const attribute of ['mask', 'pattern', 'guide', 'visibility', 'definitions', 'showPrefix', 'format']) {
            expect(element().hasAttribute(attribute)).toBe(false);
        }
    });

    it('distinguishes entered zero from a zero guide', async () => {
        const onValueChange = vi.fn();
        await render(<Controlled mask={{ pattern: '00 00-00', guide: '0' }} onValueChange={onValueChange} />);
        await field().click();
        await userEvent.keyboard('0');
        expect(onValueChange).toHaveBeenLastCalledWith({ value: '0', maskedValue: nbsp('00 00-00') });
    });

    it('prevents editing and focusing when disabled', async () => {
        const onValueChange = vi.fn();
        await render(<Mask aria-label="Mask" mask="00-00" defaultValue="12" disabled onValueChange={onValueChange} />);
        element().focus();
        await expect.element(field()).not.toHaveFocus();
        clipboard('paste', '99');
        expect(onValueChange).not.toHaveBeenCalled();
        await expect.element(field()).toHaveValue('12-');
    });

    it('preserves readOnly focus and copying while preventing edits', async () => {
        const onValueChange = vi.fn();
        await render(<Mask aria-label="Mask" mask="00-00" defaultValue="12" readOnly onValueChange={onValueChange} />);
        element().focus();
        await expect.element(field()).toHaveFocus();
        select(0, element().value.length);
        expect(clipboard('copy').getData('text/plain')).toBe('12');
        clipboard('paste', '99');
        await userEvent.keyboard('9{Backspace}{Delete}');
        expect(onValueChange).not.toHaveBeenCalled();
        await expect.element(field()).toHaveValue('12-__');
        await expect.element(field()).toHaveFocus();
    });

    it('forwards native refs, name, label and helper accessibility', async () => {
        const ref = createRef<HTMLInputElement>();
        const rootRef = createRef<HTMLDivElement>();
        await render(
            <Mask
                ref={ref}
                aria-label="Mask"
                name="account"
                mask="00-00"
                label={{ value: 'Label' }}
                caption="Help"
                rootProps={{ ref: rootRef }}
            />,
        );
        expect(ref.current).toBe(element());
        expect(rootRef.current?.classList.contains('sdds-core-mask-root')).toBe(true);
        expect(element().name).toBe('account');
        await expect.element(field()).toHaveAccessibleDescription('Help');
        await page.getByText('Label', { exact: true }).click();
        await expect.element(field()).toHaveFocus();
    });

    it('keeps the native input node and focus when changing the mask', async () => {
        const result = await render(<Mask aria-label="Mask" mask="00-00" defaultValue="12" />);
        await field().click();
        const target = element();
        await result.rerender(<Mask aria-label="Mask" mask="000-000" defaultValue="12" />);
        expect(element()).toBe(target);
        await expect.element(field()).toHaveFocus();
        await expect.element(field()).toHaveValue('12_-___');
    });

    it('renders a full guide independently from native placeholder', async () => {
        await render(
            <Mask
                aria-label="Mask"
                mask={{ pattern: '00-00', visibility: 'always' }}
                placeholder="Different placeholder"
            />,
        );
        expect(element().placeholder).toBe('Different placeholder');
        expect(document.querySelector('.sdds-core-mask-presentation')?.getAttribute('aria-hidden')).toBe('true');
    });

    it('keeps left and right content clicks separate from field focus', async () => {
        await render(
            <Mask
                aria-label="Mask"
                mask="00-00"
                contentBefore={<span>Left content</span>}
                contentAfter={<button type="button">Right action</button>}
            />,
        );
        await page.getByText('Left content', { exact: true }).click();
        await expect.element(field()).not.toHaveFocus();
        await page.getByRole('button', { name: 'Right action' }).click();
        await expect.element(field()).not.toHaveFocus();
        const background = document.querySelector(`.${inputClasses.inputField}`) as HTMLDivElement;
        background.click();
        await expect.element(field()).toHaveFocus();
    });

    it('lets Input render a native field with a custom visual layer', async () => {
        const ref = createRef<HTMLInputElement>();
        await render(
            <Input
                ref={ref}
                aria-label="Mask"
                renderInput={(props) => (
                    <div>
                        <input {...props} />
                        <span>Layer</span>
                    </div>
                )}
            />,
        );
        expect(ref.current).toBe(element());
        await field().fill('Text');
        await expect.element(field()).toHaveValue('Text');
    });
});
