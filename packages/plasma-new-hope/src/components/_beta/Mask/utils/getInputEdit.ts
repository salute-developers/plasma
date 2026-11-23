const codePointAt = (value: string, start: number) => {
    const point = value.codePointAt(start);
    return point === undefined ? '' : String.fromCodePoint(point);
};

const codePointBefore = (value: string, end: number) => {
    let start = Math.max(0, end - 1);
    const last = value.charCodeAt(start);
    if (last >= 0xdc00 && last <= 0xdfff && start > 0) {
        const first = value.charCodeAt(start - 1);
        if (first >= 0xd800 && first <= 0xdbff) {
            start--;
        }
    }

    return value.slice(start, end);
};

/** Восстанавливает изменение для мобильных клавиатур и автозаполнения без beforeinput. */
export const getInputEdit = (previous: string, next: string, caret: number | null) => {
    // Привязываем неизменившееся окончание к каретке, чтобы различать правки среди одинаковых символов.
    const nextCaret = Math.max(0, Math.min(caret ?? next.length, next.length));
    const suffix = next.slice(nextCaret);
    const stableSuffix = previous.endsWith(suffix);
    let end = stableSuffix ? previous.length - suffix.length : previous.length;
    let nextEnd = stableSuffix ? nextCaret : next.length;

    // Если окончание после каретки изменилось, ищем общую часть строк с конца по Unicode-символам.
    while (!stableSuffix && end > 0 && nextEnd > 0) {
        const previousChar = codePointBefore(previous, end);
        const nextChar = codePointBefore(next, nextEnd);
        if (previousChar !== nextChar) {
            break;
        }
        end -= previousChar.length;
        nextEnd -= nextChar.length;
    }

    // Отсекаем общий префикс: остаток задаёт заменяемый диапазон и вставленный текст.
    let start = 0;
    while (start < Math.min(end, nextEnd)) {
        const previousChar = codePointAt(previous, start);
        const nextChar = codePointAt(next, start);
        if (previousChar !== nextChar) {
            break;
        }
        start += previousChar.length;
    }

    return { selection: { start, end }, input: next.slice(start, nextEnd) };
};
