import { describe, expect, it } from 'vitest';

import { buildMaskState, caretEnd, clampSelection, compileMask, editMask, parseMaskValue } from '../../utils/mask';
import type { MaskFormatter } from '../../Mask.types';
import { getInputEdit } from '../../utils/getInputEdit';

const nbsp = (text: string) => text.replace(/ /g, '\u00a0');
const definition = () => compileMask({ pattern: '00 00-00' });
const state = (value: string) => parseMaskValue(definition(), value);

describe('Mask format', () => {
    it('uses the same defaults for a string and a pattern object', () => {
        const short = parseMaskValue(compileMask('00-00'), '12');
        const configured = parseMaskValue(compileMask({ pattern: '00-00' }), '12');
        expect(short).toEqual(configured);
    });

    it('extends standard definitions and can override them', () => {
        const extended = compileMask({ pattern: 'X0aя*', definitions: { X: /[A-Z]/ } });
        expect(parseMaskValue(extended, 'A1bё!').visibleValue).toBe('A1bё!');
        const overridden = compileMask({ pattern: '00', definitions: { 0: /[A-Z]/ } });
        expect(parseMaskValue(overridden, '1AB2').visibleValue).toBe('AB');
    });

    it.each(['', 'XX'])('rejects a definition key containing more or less than one character: %s', (key) => {
        expect(() => compileMask({ pattern: '00', definitions: { [key]: /./ } })).toThrow(/definition keys/);
    });

    it('supports a Unicode definition key and repeated Unicode guide', () => {
        const current = parseMaskValue(
            compileMask({ pattern: '🔢🔢', definitions: { '🔢': /[0-9]/ }, guide: '🟦' }),
            '1',
        );
        expect(current.maskedValue).toBe('1🟦');
        expect(caretEnd(current)).toBe(1);
    });

    it('counts Unicode guide characters independently of UTF-16 offsets', () => {
        const current = parseMaskValue(compileMask({ pattern: '00-00', guide: '🟦🟦-🟩🟩' }), '1');
        expect(current.maskedValue).toBe('1🟦-🟩🟩');
        expect(current.segments[1]).toMatchObject({ start: 1, end: 3 });
    });

    it.each(['7123456789', '7495500000'])('does not consume a raw leading country-code digit: %s', (value) => {
        const current = parseMaskValue(compileMask({ pattern: '+7 (000) 000-00-00' }), value);
        expect(current.values.join('')).toBe(value);
    });

    it('does not consume a raw digit matching an internal numeric constant', () => {
        const current = parseMaskValue(compileMask({ pattern: '00\\000' }), '1203');
        expect(current.values.join('')).toBe('1203');
        expect(current.visibleValue).toBe('12003');
    });

    it('preserves the full initial bank account value', () => {
        const current = parseMaskValue(compileMask('00000 000 000000000000'), '3010181');

        expect(current.visibleValue).toBe(nbsp('30101 81'));
        expect(current.maskedValue).toBe(nbsp('30101 81_ ____________'));
    });

    it.each(['123456', '12 34-56', '12\u00a034-56'])('parses raw or formatted value: %s', (value) => {
        expect(state(value).visibleValue).toBe(nbsp('12 34-56'));
    });

    it('keeps a separate full guide and visible value', () => {
        const value = state('12');
        expect(value.visibleValue).toBe(nbsp('12 '));
        expect(value.maskedValue).toBe(nbsp('12 __-__'));
        expect(value.values).toEqual(['1', '2', null, null, null, null]);
    });

    it('marks separators, guides and entered zeroes separately', () => {
        const value = parseMaskValue(compileMask({ pattern: '00-00', guide: '0' }), '10');
        expect(value.maskedValue).toBe('10-00');
        expect(value.segments.map((segment) => segment.kind)).toEqual([
            'value',
            'value',
            'separator',
            'placeholder',
            'placeholder',
        ]);
    });

    it('supports a full guide template', () => {
        const value = parseMaskValue(compileMask({ pattern: '00/00/0000', guide: 'DD/MM/YYYY' }), '12');
        expect(value.maskedValue).toBe('12/MM/YYYY');
    });

    it('supports an empty guide character', () => {
        expect(parseMaskValue(compileMask({ pattern: '00-00', guide: '' }), '12').maskedValue).toBe('12-');
    });

    it('preserves constants and escapes reserved characters', () => {
        const value = parseMaskValue(compileMask({ pattern: '\\a0\\000' }), '123');
        expect(value.visibleValue).toBe('a1023');
    });

    it('supports Latin, Cyrillic including ё and wildcard symbols', () => {
        const value = parseMaskValue(compileMask({ pattern: 'aa-яя-**' }), 'AzёЯ!?');
        expect(value.visibleValue).toBe('Az-ёЯ-!?');
    });

    it('does not retain lastIndex of global custom expressions', () => {
        const regexp = /[A-Z]/g;
        regexp.lastIndex = 10;
        const value = parseMaskValue(compileMask({ pattern: 'XX', definitions: { X: regexp } }), 'AB');
        expect(value.visibleValue).toBe('AB');
        expect(regexp.lastIndex).toBe(10);
    });

    it('filters invalid values and truncates overflow', () => {
        expect(state('a1b23456789').visibleValue).toBe(nbsp('12 34-56'));
    });

    it('supports a trailing escaped slash', () => {
        expect(parseMaskValue(compileMask({ pattern: '00\\' }), '12').visibleValue).toBe('12\\');
    });

    it('can keep the empty prefix visible', () => {
        expect(parseMaskValue(compileMask({ pattern: '+7 00', showPrefix: true }), '').visibleValue).toBe(nbsp('+7 '));
        expect(parseMaskValue(compileMask({ pattern: '+7 00' }), '').visibleValue).toBe('');
    });

    it('validates the visible guide length', () => {
        expect(() => compileMask({ pattern: '00', guide: 'ABC' })).toThrow(/guide/);
        expect(() => compileMask({ pattern: '00', guide: 'D' })).not.toThrow();
        expect(() => compileMask({ pattern: '\\a00', guide: 'aDD' })).not.toThrow();
    });

    it('rejects line breaks with custom definitions and in literal or guide text', () => {
        const custom = parseMaskValue(compileMask({ pattern: 'XX', definitions: { X: /[\s\S]/ } }), 'a\r\nb');
        expect(custom.visibleValue).toBe('ab');

        const literal = parseMaskValue(compileMask({ pattern: '0\r\n0', guide: '_\n_' }), '12');
        expect(literal.maskedValue).toBe('12');
    });

    it('removes line breaks from formatter results and adjusts the selection', () => {
        const format: MaskFormatter = () => ({
            value: 'a\nb',
            maskedValue: 'a\r\nb',
            selection: { start: 3, end: 3 },
        });
        const current = editMask(parseMaskValue(compileMask({ format }), ''), { start: 0, end: 0 }, 'x');

        expect(current.state.visibleValue).toBe('ab');
        expect(current.state.maskedValue).toBe('ab');
        expect(current.selection).toEqual({ start: 1, end: 1 });
    });

    it('applies URL sanitation to plain text, pattern and formatter values', () => {
        expect(parseMaskValue(compileMask(undefined, 'url'), '  a  ').visibleValue).toBe('a');

        const pattern = compileMask({ pattern: ' *** ', guide: ' ___ ' }, 'url');
        expect(parseMaskValue(pattern, '  a  ').maskedValue).toBe('a__');
        expect(parseMaskValue(pattern, '  a  ').values).toEqual(['a', null, null]);

        const format: MaskFormatter = () => ({
            value: '  a  ',
            maskedValue: '  a  ',
            selection: { start: 5, end: 5 },
        });
        const formatted = editMask(parseMaskValue(compileMask({ format }, 'url'), ''), { start: 0, end: 0 }, 'x');
        expect(formatted.state.visibleValue).toBe('a');
        expect(formatted.selection).toEqual({ start: 1, end: 1 });
    });

    it('preserves surrounding whitespace for ordinary text inputs', () => {
        expect(parseMaskValue(compileMask(), '  Обычный текст  ').visibleValue).toBe('  Обычный текст  ');
    });

    it('accepts plain text when no mask is specified', () => {
        const value = parseMaskValue(compileMask(), 'Обычный текст');
        expect(value.visibleValue).toBe('Обычный текст');
        expect(value.maskedValue).toBe('Обычный текст');
    });
});

describe('Mask edits and caret', () => {
    it('pastes raw digits matching a numeric constant without losing any digit', () => {
        const value = parseMaskValue(compileMask({ pattern: '00\\000' }), '');
        const result = editMask(value, { start: 0, end: 0 }, '1203');
        expect(result.state.values.join('')).toBe('1203');
        expect(result.state.visibleValue).toBe('12003');
    });

    it('filters line breaks in a wildcard mask for the single-line input', () => {
        const value = parseMaskValue(compileMask({ pattern: '****' }), '');
        const result = editMask(value, { start: 0, end: 0 }, 'a\r\nb');
        expect(result.state.visibleValue).toBe('ab');
    });

    it.each(['+74955000000', '+7 (495) 500-00-00', '74955000000'])('pastes a complete phone number: %s', (text) => {
        const value = parseMaskValue(compileMask({ pattern: '+7 (000) 000-00-00' }), '');
        const result = editMask(value, { start: 4, end: 4 }, text);
        expect(result.state.visibleValue).toBe(nbsp('+7 (495) 500-00-00'));
    });

    it('overwrites a filled position without shifting the suffix', () => {
        const result = editMask(state('123456'), { start: 1, end: 1 }, '9');
        expect(result.state.visibleValue).toBe(nbsp('19 34-56'));
        expect(result.selection).toEqual({ start: 3, end: 3 });
    });

    it('pastes formatted data without inserting separators into editable positions', () => {
        const result = editMask(state(''), { start: 0, end: 0 }, '12 34-56');
        expect(result.state.visibleValue).toBe(nbsp('12 34-56'));
    });

    it('pastes a complete phone number with its prefix', () => {
        const value = parseMaskValue(compileMask({ pattern: '+7 000 000-00-00' }), '');
        const result = editMask(value, { start: 3, end: 3 }, '+7 495 500-00-00');
        expect(result.state.visibleValue).toBe(nbsp('+7 495 500-00-00'));
    });

    it('replaces a selection without moving later data', () => {
        const result = editMask(state('123456'), { start: 1, end: 4 }, '9');
        expect(result.state.maskedValue).toBe(nbsp('19 _4-56'));
    });

    it('ignores invalid input without removing selected data', () => {
        const value = state('123456');
        const result = editMask(value, { start: 1, end: 4 }, 'abc');
        expect(result.state.values).toEqual(value.values);
    });

    it('backspaces to the left across a separator without shifting values', () => {
        const result = editMask(state('123456'), { start: 3, end: 3 }, '', 'backspace');
        expect(result.state.maskedValue).toBe(nbsp('1_ 34-56'));
        expect(result.selection).toEqual({ start: 1, end: 1 });
    });

    it('backspaces the final value and returns to the first slot when empty', () => {
        const result = editMask(state('1'), { start: 1, end: 1 }, '', 'backspace');
        expect(result.state.visibleValue).toBe('');
        expect(result.selection).toEqual({ start: 0, end: 0 });
    });

    it.each([
        [0, '_2 34-56', 0],
        [1, '1_ 34-56', 1],
        [2, '12 _4-56', 3],
        [5, '12 34-_6', 6],
        [8, '12 34-56', 8],
    ] as const)('deletes to the right at %s without shifting later values', (position, expected, caret) => {
        const result = editMask(state('123456'), { start: position, end: position }, '', 'delete');
        expect(result.state.maskedValue).toBe(nbsp(expected));
        expect(result.selection).toEqual({ start: caret, end: caret });
    });

    it('deletes a complete Unicode character to the right', () => {
        const value = parseMaskValue(compileMask({ pattern: '****' }), 'a😀b');
        const result = editMask(value, { start: 1, end: 1 }, '', 'delete');
        expect(result.state.maskedValue).toBe('a_b_');
        expect(result.selection).toEqual({ start: 1, end: 1 });
    });

    it('repeatedly deletes later values without moving the caret through empty positions', () => {
        let current = state('123456');
        for (let index = 0; index < 5; index++) {
            const result = editMask(current, { start: 1, end: 1 }, '', 'delete');
            current = result.state;
            expect(result.selection).toEqual({ start: 1, end: 1 });
        }
        expect(current.maskedValue).toBe(nbsp('1_ __-__'));
    });

    it.each(['delete', 'backspace', 'insert'] as const)('compacts selected values on %s', (operation) => {
        const result = editMask(state('123456'), { start: 1, end: 4 }, '', operation);
        expect(result.state.maskedValue).toBe(nbsp('14 56-__'));
        expect(result.selection).toEqual({ start: 1, end: 1 });
    });

    it('keeps mixed rules valid when compacting a selection', () => {
        const value = parseMaskValue(compileMask({ pattern: 'aa00' }), 'AB12');
        const result = editMask(value, { start: 0, end: 1 }, '', 'delete');
        expect(result.state.maskedValue).toBe('B_12');
    });

    it('preserves other empty positions when deleting a selected value', () => {
        const value = buildMaskState(definition(), ['1', '2', null, '4', '5', '6']);
        const result = editMask(value, { start: 1, end: 2 }, '', 'delete');
        expect(result.state.maskedValue).toBe(nbsp('1_ 45-6_'));
    });

    it('clears all selected values', () => {
        const result = editMask(state('123456'), { start: 0, end: 8 }, '', 'delete');
        expect(result.state.visibleValue).toBe('');
        expect(result.state.maskedValue).toBe(nbsp('__ __-__'));
    });

    it('does not delete the protected prefix', () => {
        const value = parseMaskValue(compileMask({ pattern: '+7 00' }), '');
        expect(editMask(value, { start: 3, end: 3 }, '', 'backspace').state).toBe(value);
    });

    it('finds the caret after entered data and clamps out of the guide', () => {
        expect(caretEnd(state('12'))).toBe(3);
        expect(caretEnd(state('123456'))).toBe(8);
        expect(clampSelection(state('12'), { start: 8, end: 8 })).toEqual({ start: 3, end: 3 });
        expect(clampSelection(state('123456'), { start: 2, end: 2 })).toEqual({ start: 3, end: 3 });
    });

    it('keeps native UTF-16 caret offsets for astral characters', () => {
        const value = parseMaskValue(compileMask({ pattern: '**' }), '😀');
        expect(caretEnd(value)).toBe(2);
        const result = editMask(value, { start: 2, end: 2 }, 'A');
        expect(result.state.visibleValue).toBe('😀A');
        expect(result.selection).toEqual({ start: 3, end: 3 });
    });

    it('does not mutate the previous state', () => {
        const value = state('123456');
        const before = [...value.values];
        editMask(value, { start: 1, end: 4 }, '', 'delete');
        expect(value.values).toEqual(before);
    });

    it('backspaces a complete Unicode code point in formatter mode', () => {
        const format: MaskFormatter = ({ value, input, selection }) => {
            const next =
                input === undefined ? value : value.slice(0, selection.start) + input + value.slice(selection.end);
            return { value: next, selection: { start: selection.start, end: selection.start } };
        };
        const current = parseMaskValue(compileMask({ format }), '😀');
        const result = editMask(current, { start: 2, end: 2 }, '', 'backspace');

        expect(result.state.visibleValue).toBe('');
    });

    it('supports a custom formatter with string input and output', () => {
        const format: MaskFormatter = ({ value, input, selection }) => {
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
        };
        const value = parseMaskValue(compileMask({ format }), 'ab');
        const result = editMask(value, { start: 2, end: 2 }, 'c');
        expect(result.state.visibleValue).toBe('ABC');
        expect(result.selection).toEqual({ start: 3, end: 3 });
    });

    it('uses the formatted value as the full value when the formatter omits maskedValue', () => {
        const format: MaskFormatter = ({ value, selection }) => ({ value: value.toUpperCase(), selection });
        const current = parseMaskValue(compileMask({ format }), 'ab');
        expect(current.visibleValue).toBe('AB');
        expect(current.maskedValue).toBe('AB');
        expect(current.segments.every((segment) => segment.kind === 'value')).toBe(true);
    });

    it('normalizes invalid values when rebuilding a mask', () => {
        expect(buildMaskState(definition(), ['A', '2']).values).toEqual([null, '2', null, null, null, null]);
    });
});

describe('Native edit recovery', () => {
    it.each([
        ['__-__', '1__-__', 1, 0, 0, '1'],
        ['11-__', '111-__', 1, 0, 0, '1'],
        ['12-34', '1-34', 1, 1, 2, ''],
        ['12-34', '99', 2, 0, 5, '99'],
        ['__', 'ё__', 1, 0, 0, 'ё'],
    ])('recovers %s → %s', (previous, next, caret, start, end, input) => {
        expect(getInputEdit(previous as string, next as string, caret as number)).toEqual({
            selection: { start, end },
            input,
        });
    });

    it('keeps recovered replacements on complete surrogate pairs', () => {
        expect(getInputEdit('😀_', '😛_', 2)).toEqual({
            selection: { start: 0, end: 2 },
            input: '😛',
        });
    });
});
