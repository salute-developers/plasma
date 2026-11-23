import type {
    MaskDefinitions,
    MaskFormatResult,
    MaskOptions,
    MaskProps,
    MaskSelection,
    MaskFormatter,
} from '../Mask.types';

const singleLine = (value: string) => value.replace(/[\r\n]/g, '');
const asciiWhitespace = /^[\t\n\f\r ]$/;
const sanitizeByType = (value: string, type: NonNullable<MaskProps['type']>) => {
    const normalized = singleLine(value);
    return type === 'url' ? normalized.replace(/^[\t\n\f\r ]+|[\t\n\f\r ]+$/g, '') : normalized;
};

const normalizeSelectionOffsets = (
    source: string,
    selection: MaskSelection,
    type: NonNullable<MaskProps['type']>,
): MaskSelection => {
    const singleLineSource = singleLine(source);
    const normalized = sanitizeByType(source, type);
    const leadingLength = type === 'url' ? singleLineSource.match(/^[\t\n\f\r ]*/)?.[0].length ?? 0 : 0;
    const normalizePosition = (position: number) => {
        const sourcePosition = singleLine(source.slice(0, position)).length;
        return Math.max(0, Math.min(normalized.length, sourcePosition - leadingLength));
    };

    return { start: normalizePosition(selection.start), end: normalizePosition(selection.end) };
};

const normalizeFormatResult = (result: MaskFormatResult, type: NonNullable<MaskProps['type']>): MaskFormatResult => {
    const maskedValue = result.maskedValue ?? result.value;

    return {
        value: sanitizeByType(result.value, type),
        maskedValue: result.maskedValue === undefined ? undefined : sanitizeByType(result.maskedValue, type),
        selection: normalizeSelectionOffsets(maskedValue, result.selection, type),
    };
};

// Стандартные обозначения шаблона; пользовательские definitions могут дополнять и переопределять их.
const defaultDefinitions: MaskDefinitions = {
    0: /[0-9]/,
    a: /[a-zA-Z]/,
    я: /[а-яА-ЯёЁ]/,
    '*': /./,
};

type Token = { char: string; slot: number; regexp?: RegExp; placeholder: string };
// Границы сегментов хранятся в единицах UTF-16, как selectionStart/selectionEnd нативного input.
export type MaskSegment = {
    text: string;
    kind: 'value' | 'separator' | 'placeholder';
    start: number;
    end: number;
    slot: number;
};
export type MaskDefinition = {
    tokens: Token[];
    slots: Token[];
    showPrefix: boolean;
    format: MaskFormatter | undefined;
    active: boolean;
    type: NonNullable<MaskProps['type']>;
};

// Заполненность позиций хранится отдельно от строк: null отличается от введённого символа направляющей.
export type MaskState = {
    definition: MaskDefinition;
    values: Array<string | null>;
    visibleValue: string;
    maskedValue: string;
    segments: MaskSegment[];
    visibleEnd: number;
};

export const accepts = (token: Token, char: string) => {
    if (/[\r\n]/.test(char)) {
        return false;
    }

    // Проверяем независимое выражение: флаги g/y и lastIndex исходного RegExp не влияют на результат.
    const { regexp } = token;
    return Boolean(regexp && new RegExp(regexp.source, regexp.flags.replace(/[gy]/g, '')).test(char));
};

// Приводим строковую и объектную настройки к токенам шаблона и списку редактируемых позиций.
export const compileMask = (
    mask?: MaskProps['mask'],
    type: NonNullable<MaskProps['type']> = 'text',
): MaskDefinition => {
    const options: MaskOptions = typeof mask === 'string' ? { pattern: mask } : mask ?? { pattern: '' };
    const pattern = sanitizeByType(options.pattern ?? '', type);
    const { format } = options;
    const guide = Array.from(sanitizeByType(options.guide ?? '_', type));
    const showPrefix = options.showPrefix ?? false;
    const definitions = { ...defaultDefinitions, ...options.definitions };
    const tokens: Token[] = [];
    const slots: Token[] = [];
    let escaped = false;

    // Проверяем взаимоисключающие режимы и длину пользовательских обозначений.
    if (format && options.pattern !== undefined) {
        throw new Error('Mask: pattern and format cannot be used together');
    }

    if (Object.keys(definitions).some((key) => Array.from(key).length !== 1)) {
        throw new Error('Mask: definition keys must contain exactly one character');
    }

    // Разбираем Unicode-символы: экранированные символы становятся константами, остальные сверяем с правилами.
    Array.from(pattern).forEach((char) => {
        if (!escaped && char === '\\') {
            escaped = true;
            return;
        }

        const regexp = escaped ? undefined : definitions[char];
        const token: Token = {
            char: char === ' ' ? '\u00a0' : char,
            slot: regexp ? slots.length : -1,
            regexp,
            placeholder: guide.length <= 1 ? guide[0] ?? '' : guide[tokens.length] ?? '',
        };
        escaped = false;
        tokens.push(token);

        if (token.slot >= 0) {
            slots.push(token);
        }
    });

    if (escaped) {
        tokens.push({ char: '\\', slot: -1, placeholder: '' });
    }

    // Полная направляющая соответствует видимым токенам, без символов экранирования.
    if (guide.length > 1 && guide.length !== tokens.length) {
        throw new Error('Mask: guide must be a single character or match the visible pattern length');
    }

    return { tokens, slots, showPrefix, format, active: Boolean(pattern), type };
};

// Сравниваем содержание правил, чтобы новый эквивалентный объект настроек не сбрасывал каретку и историю.
export const sameMaskDefinition = (left: MaskDefinition, right: MaskDefinition) =>
    left.active === right.active &&
    left.type === right.type &&
    left.format === right.format &&
    left.showPrefix === right.showPrefix &&
    left.tokens.length === right.tokens.length &&
    left.tokens.every((token, index) => {
        const next = right.tokens[index];
        return (
            token.char === next.char &&
            token.slot === next.slot &&
            token.placeholder === next.placeholder &&
            token.regexp?.source === next.regexp?.source &&
            token.regexp?.flags === next.regexp?.flags
        );
    });

// Обычный и неразрывный пробел считаем одной константой при разборе форматированной строки.
const sameLiteral = (char: string | undefined, literal: string) =>
    char === literal || (literal === '\u00a0' && char === ' ');
const cosmeticSeparator = (char: string) => /[\s()./-]/.test(char);

// Распознаём префикс целиком, чтобы не принять первую введённую цифру за константу шаблона.
const prefixLength = (definition: MaskDefinition, source: string[]) => {
    const firstSlot = definition.tokens.findIndex((token) => token.slot >= 0);
    const prefix = definition.tokens.slice(0, firstSlot < 0 ? definition.tokens.length : firstSlot);
    if (!prefix.length) {
        return 0;
    }

    const isData = (char: string) => definition.slots.some((token) => accepts(token, char));
    let cursor = 0;
    let markerMatched = false;
    let matched = true;
    while (cursor < source.length && /\s/.test(source[cursor])) {
        cursor++;
    }

    for (const token of prefix) {
        const matches = sameLiteral(source[cursor], token.char);
        if (!matches && !cosmeticSeparator(token.char)) {
            matched = false;
            break;
        }
        if (matches) {
            markerMatched = markerMatched || !isData(token.char);
            cursor++;
        }
    }

    if (matched && (markerMatched || source.filter(isData).length > definition.slots.length)) {
        return cursor;
    }

    // Полное числовое значение может содержать фиксированный код без скобок, пробелов и других разделителей.
    const prefixDigits = prefix
        .map((token) => token.char)
        .join('')
        .replace(/[^0-9]/g, '');
    const digits = source.filter((char) => /[0-9]/.test(char)).join('');

    if (
        !prefixDigits ||
        digits.length !== definition.slots.length + prefixDigits.length ||
        !digits.startsWith(prefixDigits) ||
        !source.every((char) => /[0-9]/.test(char) || cosmeticSeparator(char))
    ) {
        return 0;
    }

    let count = 0;
    return (
        source.findIndex((char) => {
            if (/[0-9]/.test(char)) {
                count++;
            }
            return count === prefixDigits.length;
        }) + 1
    );
};

// Отличаем исходные данные без префикса и разделителей от уже форматированной строки.
const isRawValue = (definition: MaskDefinition, source: string[], consumedPrefix: number) => {
    const isData = (char: string) => definition.slots.some((token) => accepts(token, char));
    return (
        consumedPrefix === 0 &&
        source.filter(isData).length <= definition.slots.length &&
        !definition.tokens.some(
            (token) => token.slot < 0 && !isData(token.char) && source.some((char) => sameLiteral(char, token.char)),
        )
    );
};

const sanitizeSlotValues = (values: Array<string | null>, type: NonNullable<MaskProps['type']>) => {
    if (type !== 'url') {
        return values;
    }

    const normalized = [...values];
    let first = normalized.findIndex((value) => value != null);
    while (first >= 0 && asciiWhitespace.test(normalized[first] ?? '')) {
        normalized.splice(first, 1);
        normalized.push(null);
        first = normalized.findIndex((value) => value != null);
    }

    for (let index = normalized.length - 1; index >= 0; index--) {
        const value = normalized[index];
        if (value != null && asciiWhitespace.test(value)) {
            normalized[index] = null;
        }
    }

    return normalized;
};

// Из заполненных позиций строим сегменты, полную направляющую и строку без незаполненного окончания.
export const buildMaskState = (definition: MaskDefinition, values: Array<string | null>): MaskState => {
    // Отбрасываем значения, которые перестали подходить правилам после изменения шаблона.
    const normalized = definition.slots.map((token, index) => {
        const value = values[index];
        return value != null && accepts(token, value) ? value : null;
    });

    const sanitizedValues = sanitizeSlotValues(normalized, definition.type);

    let offset = 0;
    let lastValueToken = -1;
    // Различаем введённые символы, константы и направляющую, накапливая их реальные строковые смещения.
    const segments: MaskSegment[] = definition.tokens.map((token, index) => {
        const value = token.slot < 0 ? token.char : sanitizedValues[token.slot];
        const text = value ?? token.placeholder;
        if (token.slot >= 0 && value != null) {
            lastValueToken = index;
        }

        const start = offset;
        offset += text.length;
        let kind: MaskSegment['kind'] = 'separator';
        if (token.slot >= 0) {
            kind = value == null ? 'placeholder' : 'value';
        }

        return {
            text,
            start,
            end: offset,
            slot: token.slot,
            kind,
        };
    });

    // Видимая часть включает разделители после последних данных, а в пустом поле — разрешённый префикс.
    let end = lastValueToken + 1;
    while ((lastValueToken >= 0 || definition.showPrefix) && end < segments.length && segments[end].slot < 0) {
        end++;
    }

    const visibleEnd = segments[end - 1]?.end ?? 0;
    const maskedValue = segments.map((segment) => segment.text).join('');

    return {
        definition,
        values: sanitizedValues,
        maskedValue,
        visibleValue: maskedValue.slice(0, visibleEnd),
        segments,
        visibleEnd,
    };
};

// Приводим результат собственного форматтера или обычный текст к общей модели состояния.
const customState = (definition: MaskDefinition, result: MaskFormatResult): MaskState => {
    const normalized = normalizeFormatResult(result, definition.type);
    const { value } = normalized;
    const maskedValue = normalized.maskedValue ?? value;
    let start = 0;
    const segments: MaskSegment[] = Array.from(maskedValue).map((text) => {
        const end = start + text.length;
        const segment: MaskSegment = {
            text,
            start,
            end,
            slot: -1,
            kind: end <= value.length ? 'value' : 'placeholder',
        };
        start = end;

        return segment;
    });

    return {
        definition,
        values: [],
        visibleValue: value,
        maskedValue,
        visibleEnd: value.length,
        segments,
    };
};

// Разбираем внешнее или начальное значение, учитывая режим форматтера и отсутствие шаблона.
export const parseMaskValue = (definition: MaskDefinition, value: string): MaskState => {
    const sanitizedValue = sanitizeByType(value, definition.type);
    if (definition.format) {
        return customState(definition, definition.format({ value: sanitizedValue, selection: { start: 0, end: 0 } }));
    }

    if (!definition.active) {
        return customState(definition, {
            value: sanitizedValue,
            maskedValue: sanitizedValue,
            selection: { start: sanitizedValue.length, end: sanitizedValue.length },
        });
    }

    const source = Array.from(sanitizedValue);
    const values: Array<string | null> = [];
    let cursor = prefixLength(definition, source);
    const firstSlot = definition.tokens.findIndex((token) => token.slot >= 0);
    const raw = isRawValue(definition, source, cursor);
    // В форматированной строке пропускаем константы; в исходных данных заполняем только позиции ввода.
    definition.tokens.forEach((token, index) => {
        if (index < firstSlot) {
            return;
        }

        if (token.slot < 0 && !raw && sameLiteral(source[cursor], token.char)) {
            cursor++;
            return;
        }
        if (token.slot < 0) {
            return;
        }

        while (cursor < source.length) {
            const char = source[cursor++];
            // Правило проверяем раньше направляющей: введённый ноль остаётся данными при guide="0".
            if (accepts(token, char)) {
                values[token.slot] = char;
                break;
            }

            if (char === token.placeholder) {
                values[token.slot] = null;
                break;
            }
        }
    });

    return buildMaskState(definition, values);
};

// При смене шаблона переносим заполненность по индексам позиций, сохраняя незаполненные места.
export const migrateMaskState = (state: MaskState, definition: MaskDefinition) => {
    if (state.definition === definition) {
        return state;
    }

    return state.definition.active && definition.active
        ? buildMaskState(definition, state.values)
        : parseMaskValue(definition, state.visibleValue);
};

// Переносим выделение к тем же позициям ввода, даже если длина констант и строковые смещения изменились.
export const migrateMaskSelection = (previous: MaskState, next: MaskState, selection: MaskSelection): MaskSelection => {
    if (!previous.definition.active || !next.definition.active) {
        const end = caretEnd(next);

        return { start: end, end };
    }

    const map = (position: number) => {
        const slot = previous.segments.find((segment) => segment.slot >= 0 && segment.end > position)?.slot;

        return next.segments.find((segment) => segment.slot === slot)?.start ?? caretEnd(next);
    };

    return clampSelection(next, { start: map(selection.start), end: map(selection.end) });
};

// Находим допустимый конец ввода: следующую позицию после данных или конец последнего значения.
export const caretEnd = (state: MaskState) => {
    if (!state.definition.active) {
        return state.visibleValue.length;
    }

    const last = state.segments.filter((segment) => segment.kind === 'value').pop();
    const next = state.segments.find((segment) => segment.slot >= 0 && segment.start >= (last?.end ?? 0));

    return next?.start ?? last?.end ?? 0;
};

// Ограничиваем выделение областью ввода, а одиночную каретку переводим с разделителя к позиции ввода.
export const clampSelection = (state: MaskState, selection: MaskSelection): MaskSelection => {
    const first = state.segments.find((segment) => segment.slot >= 0)?.start ?? 0;
    const end = caretEnd(state);
    const range = {
        start: Math.max(first, Math.min(selection.start, end)),
        end: Math.max(first, Math.min(selection.end, end)),
    };

    if (range.start === range.end) {
        const position =
            state.segments.find((segment) => segment.slot >= 0 && segment.start >= range.start)?.start ?? end;

        return { start: Math.min(position, end), end: Math.min(position, end) };
    }

    return range;
};

type MaskOperation = 'insert' | 'backspace' | 'delete';
type MaskEditResult = { state: MaskState; selection: MaskSelection };
type EditRange = MaskSelection & { selected: MaskSegment[] };

// Без шаблона редактируем строку или передаём диапазон и текст пользовательскому форматтеру.
const editText = (
    state: MaskState,
    selection: MaskSelection,
    input: string,
    operation: MaskOperation,
): MaskEditResult => {
    let { start, end } = selection;
    const textInput = singleLine(input);
    if (operation === 'backspace' && start === end && start > 0) {
        const character = Array.from(state.visibleValue.slice(0, start)).pop();
        start = Math.max(0, start - (character?.length ?? 1));
    }
    if (operation === 'delete' && start === end) {
        const character = Array.from(state.visibleValue.slice(end))[0];
        end += character?.length ?? 0;
    }

    const { definition } = state;
    const result = definition.format?.({ value: state.visibleValue, input: textInput, selection: { start, end } });
    const normalizedResult = result ? normalizeFormatResult(result, definition.type) : undefined;
    const text = state.visibleValue.slice(0, start) + textInput + state.visibleValue.slice(end);
    const next = normalizedResult ? customState(definition, normalizedResult) : parseMaskValue(definition, text);
    const caret =
        normalizedResult?.selection ??
        normalizeSelectionOffsets(
            text,
            { start: start + textInput.length, end: start + textInput.length },
            definition.type,
        );

    return { state: next, selection: caret };
};

// Для одиночного удаления выбираем позицию слева или справа; выделенный диапазон оставляем как есть.
const getEditRange = (state: MaskState, selection: MaskSelection, operation: MaskOperation): EditRange | null => {
    const { start, end } = selection;
    if (start !== end || operation === 'insert') {
        const selected = state.segments.filter(
            (segment) => segment.slot >= 0 && segment.start < end && segment.end > start,
        );
        return { start, end, selected };
    }

    const position = operation === 'delete' ? clampSelection(state, selection).start : start;
    // Backspace пропускает разделители; повторный Delete также пропускает уже пустые позиции.
    const segment =
        operation === 'backspace'
            ? state.segments.filter((item) => item.slot >= 0 && item.start < position).pop()
            : state.segments.find((item) => item.kind === 'value' && item.end > position);
    if (!segment) {
        return null;
    }

    return {
        start: operation === 'backspace' ? segment.start : position,
        end: segment.end,
        selected: [segment],
    };
};

// После удаления выделения сдвигаем оставшиеся значения влево, учитывая правила каждой позиции.
const compactValues = (values: Array<string | null>, selected: MaskSegment[], firstSlot: number, slots: Token[]) => {
    const removed = new Set(selected.filter((segment) => segment.kind === 'value').map((segment) => segment.slot));
    const remaining = values.filter((_, index) => index >= firstSlot && !removed.has(index));
    values.fill(null, firstSlot);
    let slot = firstSlot;

    remaining.forEach((value) => {
        if (value == null) {
            slot++;
            return;
        }
        while (slot < values.length && !accepts(slots[slot], value)) {
            slot++;
        }
        if (slot >= values.length) {
            return;
        }

        values[slot++] = value;
    });
};

// Одиночное удаление освобождает позицию; удаление выделения уплотняет значения после неё.
const removeMaskValues = (
    state: MaskState,
    selection: MaskSelection,
    range: EditRange,
    firstSlot: number,
): MaskEditResult => {
    const values = [...state.values];
    if (selection.start === selection.end) {
        range.selected.forEach((segment) => {
            values[segment.slot] = null;
        });
    } else {
        compactValues(values, range.selected, firstSlot, state.definition.slots);
    }

    const next = buildMaskState(state.definition, values);
    const caret = clampSelection(next, { start: range.start, end: range.start });
    return { state: next, selection: caret };
};

// Ищем допустимый символ начиная с текущего места, не возвращаясь к уже обработанной части вставки.
const findAcceptedIndex = (token: Token, source: string[], start: number) => {
    for (let index = start; index < source.length; index++) {
        if (accepts(token, source[index])) {
            return index;
        }
    }

    return -1;
};

// Ввод и вставка заменяют данные без сдвига; распознаём префикс и разделители вставляемой строки.
const insertMaskValues = (
    state: MaskState,
    selection: MaskSelection,
    input: string,
    range: EditRange,
    firstSlot: number,
): MaskEditResult => {
    const { definition } = state;
    const values = [...state.values];
    const source = Array.from(input);
    const firstToken = definition.tokens.findIndex((token) => token.slot === firstSlot);
    let cursor = prefixLength(definition, source);
    const raw = isRawValue(definition, source, cursor);
    let nextSlot = firstSlot;
    let applied = false;

    const tokens = firstToken < 0 ? [] : definition.tokens.slice(firstToken);
    tokens.forEach((token) => {
        if (cursor >= source.length) {
            return;
        }
        if (token.slot < 0 && !raw && sameLiteral(source[cursor], token.char)) {
            cursor++;
            return;
        }
        if (token.slot < 0) {
            return;
        }

        const index = findAcceptedIndex(token, source, cursor);
        cursor = index < 0 ? source.length : index + 1;
        if (index < 0) {
            return;
        }

        // Не очищаем выделение до первого допустимого символа: невалидная вставка сохраняет данные.
        if (!applied) {
            range.selected.forEach((segment) => {
                values[segment.slot] = null;
            });
        }

        applied = true;
        values[token.slot] = source[index];
        nextSlot = token.slot + 1;
    });

    // После успешного ввода ставим каретку на следующую позицию; при отклонённом сохраняем выделение.
    const next = buildMaskState(definition, values);
    const caret = next.segments.find((segment) => segment.slot === nextSlot)?.start ?? caretEnd(next);
    return { state: next, selection: applied ? { start: caret, end: caret } : selection };
};

// Выбираем режим редактирования, затем применяем ввод или удаление к копии значений.
export const editMask = (
    state: MaskState,
    selection: MaskSelection,
    input: string,
    operation: MaskOperation = 'insert',
): MaskEditResult => {
    if (!state.definition.active) {
        return editText(state, selection, input, operation);
    }

    const range = getEditRange(state, selection, operation);
    if (!range) {
        return { state, selection };
    }

    const firstSlot =
        range.selected[0]?.slot ??
        state.segments.find((segment) => segment.slot >= 0 && segment.start >= range.start)?.slot ??
        state.definition.slots.length;
    if (operation !== 'insert' || input === '') {
        return removeMaskValues(state, selection, range, firstSlot);
    }

    return insertMaskValues(state, selection, input, range, firstSlot);
};
