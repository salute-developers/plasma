import { useMemo, useRef, useState } from 'react';
import type {
    ChangeEvent,
    ClipboardEvent,
    CompositionEvent,
    FocusEvent,
    FormEvent,
    KeyboardEvent,
    MouseEvent,
    RefObject,
    SyntheticEvent,
    UIEvent,
} from 'react';

import { useIsomorphicLayoutEffect } from '../../../../hooks/useIsomorphicLayoutEffect';
import type { MaskProps, MaskSelection } from '../Mask.types';
import {
    caretEnd,
    clampSelection,
    compileMask,
    editMask,
    migrateMaskState,
    migrateMaskSelection,
    parseMaskValue,
    sameMaskDefinition,
} from '../utils/mask';
import type { MaskState } from '../utils/mask';
import { getInputEdit } from '../utils/getInputEdit';

type InputSelection = MaskSelection & { direction?: 'forward' | 'backward' | 'none' };
type HistoryEntry = { state: MaskState; selection: InputSelection };
type ControlledEdit = {
    edit: MaskState;
    previous: HistoryEntry;
    operation?: 'undo' | 'redo';
};

// Читаем границы и направление нативного выделения для восстановления каретки и истории.
const readSelection = (element: HTMLInputElement): InputSelection => ({
    start: element.selectionStart ?? 0,
    end: element.selectionEnd ?? 0,
    direction: element.selectionDirection ?? 'none',
});

// Обновляем выделение только при отличиях, чтобы не вызывать лишние нативные события.
const writeSelection = (element: HTMLInputElement, selection: InputSelection) => {
    if (element.selectionStart === null) {
        return;
    }

    const unchanged =
        element.selectionStart === selection.start &&
        element.selectionEnd === selection.end &&
        (selection.direction === undefined || element.selectionDirection === selection.direction);
    if (unchanged) {
        return;
    }

    element.setSelectionRange(
        selection.start,
        selection.end,
        selection.direction ?? element.selectionDirection ?? 'none',
    );
};

// Рассчитываем переходы по позициям ввода, отдельно обрабатывая границы и снятие выделения стрелкой.
const getCaretPosition = (state: MaskState, selection: MaskSelection, key: string) => {
    const end = caretEnd(state);
    const positions = state.segments
        .filter((segment) => segment.slot >= 0 && segment.start <= end)
        .map((segment) => segment.start);
    positions.push(end);

    if (key === 'Home') {
        return positions[0] ?? 0;
    }
    if (key === 'End') {
        return end;
    }
    if (selection.start !== selection.end) {
        return key === 'ArrowLeft' ? selection.start : selection.end;
    }
    if (key === 'ArrowLeft') {
        return positions.filter((point) => point < selection.start).pop() ?? positions[0] ?? 0;
    }

    return positions.find((point) => point > selection.end) ?? end;
};

export const useMask = (props: MaskProps, inputRef: RefObject<HTMLInputElement>) => {
    // Отделяем настройки движка от свойств Input и компилируем шаблон.
    const { mask, value, defaultValue, onValueChange, ...inputProps } = props;

    const visibility = typeof mask === 'object' ? mask.visibility ?? 'focus' : 'focus';
    const compiled = useMemo(() => compileMask(mask, props.type), [mask, props.type]);

    // Пересоздание эквивалентного объекта настроек не сбрасывает каретку и историю.
    const definitionCache = useRef(compiled);
    if (!sameMaskDefinition(definitionCache.current, compiled)) {
        definitionCache.current = compiled;
    }
    const definition = definitionCache.current;

    // Храним значение, историю, состояние фокуса и прокрутки.
    const [internal, setInternal] = useState(() => parseMaskValue(definition, value ?? defaultValue ?? ''));
    const lastAccepted = useRef(internal);
    const lastEdit = useRef<MaskState | null>(null);
    const lastEditSelection = useRef<InputSelection | null>(null);
    const [focused, setFocused] = useState(false);
    const [compositionValue, setCompositionValue] = useState<string | null>(null);
    const [selection, setSelection] = useState<InputSelection>({ start: 0, end: 0 });
    const [scrollLeft, setScrollLeft] = useState(0);
    const justFocused = useRef(false);
    const pendingSelection = useRef<InputSelection | null>(null);
    const history = useRef<{ past: HistoryEntry[]; future: HistoryEntry[] }>({ past: [], future: [] });
    const controlledEdit = useRef<ControlledEdit | null>(null);
    const composing = useRef(false);
    const skipCompositionChange = useRef(false);

    // В управляемом режиме сохраняем модель последней правки, если потребитель подтвердил её строкой.
    // Это позволяет отличать введённые символы от совпадающих с ними символов направляющей.
    const state = useMemo(() => {
        if (value === undefined) {
            return migrateMaskState(internal, definition);
        }
        const edited = lastEdit.current;
        if (edited && (value === edited.visibleValue || value === edited.maskedValue)) {
            return migrateMaskState(edited, definition);
        }

        const accepted = lastAccepted.current;
        if (value === accepted.visibleValue || value === accepted.maskedValue) {
            return migrateMaskState(accepted, definition);
        }

        return parseMaskValue(definition, value);
    }, [definition, internal, value]);

    // Выбираем представление направляющей в зависимости от настроек и состояния фокуса.
    const showTemplate = visibility === 'always' || (visibility === 'focus' && focused);
    const displayValue = showTemplate ? state.maskedValue : state.visibleValue;
    const segments = showTemplate
        ? state.segments
        : state.segments.filter((segment) => segment.end <= state.visibleEnd);
    const previousState = useRef(state);
    const previousValue = useRef(value);

    // Восстанавливаем каретку после записи значения в DOM и синхронизируем прокрутку декоративного слоя.
    useIsomorphicLayoutEffect(() => {
        const element = inputRef.current;
        const changedDefinition = previousState.current.definition !== definition;
        const externalChange = previousValue.current !== value && value !== undefined && state !== lastEdit.current;
        const acceptedControlledEdit =
            value !== undefined && controlledEdit.current?.edit === lastEdit.current && state === lastEdit.current;

        if (acceptedControlledEdit && controlledEdit.current) {
            const pending = controlledEdit.current;
            lastAccepted.current = state;

            if (pending.operation) {
                const source = pending.operation === 'redo' ? history.current.future : history.current.past;
                const target = pending.operation === 'redo' ? history.current.past : history.current.future;
                if (source[source.length - 1]?.state === pending.edit) {
                    source.pop();
                    target.push(pending.previous);
                    history.current.past = history.current.past.slice(-100);
                }
            } else {
                const { past } = history.current;
                const entries = past[past.length - 1]?.state.definition === definition ? past : [];
                history.current.past = [...entries, pending.previous].slice(-100);
                history.current.future = [];
            }
            controlledEdit.current = null;
        }

        // Управляемое значение может прийти позже локального редактирования, например из Storybook args.
        // Восстанавливаем его каретку после подтверждения значения потребителем.
        if (state === lastEdit.current && lastEditSelection.current) {
            pendingSelection.current = pendingSelection.current ?? lastEditSelection.current;
            lastEditSelection.current = null;
        }

        // Новые правила или внешнее значение делают прежнюю историю редактирования неактуальной.
        if (changedDefinition || externalChange) {
            lastAccepted.current = state;
            history.current = { past: [], future: [] };
            controlledEdit.current = null;
            lastEditSelection.current = null;
        }

        // При смене шаблона переносим выделение по позициям ввода, а не по строковым смещениям.
        if (changedDefinition) {
            pendingSelection.current = {
                ...selection,
                ...migrateMaskSelection(previousState.current, state, selection),
            };
        }
        if (externalChange && !pendingSelection.current) {
            pendingSelection.current = selection;
        }
        previousState.current = state;
        previousValue.current = value;

        // Восстанавливаем нативное выделение только у поля в фокусе.
        if (!element || !pendingSelection.current || element !== element.ownerDocument.activeElement) {
            return;
        }

        const next = definition.active
            ? { ...pendingSelection.current, ...clampSelection(state, pendingSelection.current) }
            : pendingSelection.current;
        pendingSelection.current = null;
        writeSelection(element, next);
        setSelection((current) => (current.start === next.start && current.end === next.end ? current : next));
        setScrollLeft(element.scrollLeft);
    });

    // Передаём потребителю отформатированное значение и событие с нативным input в target/currentTarget.
    const notify = (next: MaskState, event: SyntheticEvent<HTMLInputElement>) => {
        const element = event.currentTarget;
        const nextDisplay = showTemplate ? next.maskedValue : next.visibleValue;
        element.value = nextDisplay;
        // Ввод, вставка, вырезание и клавиатурные операции сообщают об изменении одинаково.
        const change: ChangeEvent<HTMLInputElement> = {
            ...event,
            type: 'change',
            target: element,
            currentTarget: element,
            preventDefault: () => event.preventDefault(),
            stopPropagation: () => event.stopPropagation(),
            isDefaultPrevented: () => event.isDefaultPrevented(),
            isPropagationStopped: () => event.isPropagationStopped(),
            persist: () => event.persist(),
        };
        props.onChange?.(change);
        onValueChange?.({ maskedValue: next.maskedValue, value: next.visibleValue });
    };

    // Фиксируем результат операции и каретку; реальное изменение добавляем в историю и сообщаем наружу.
    const commit = (
        next: MaskState,
        nextSelection: MaskSelection,
        event: SyntheticEvent<HTMLInputElement>,
        record = true,
        previousSelection = readSelection(event.currentTarget),
    ) => {
        const changed =
            next.maskedValue !== state.maskedValue ||
            next.visibleValue !== state.visibleValue ||
            next.values.some((char, index) => char !== state.values[index]);
        if (changed && record && value !== undefined) {
            controlledEdit.current = {
                edit: next,
                previous: { state, selection: previousSelection },
            };
        }
        if (!changed) {
            controlledEdit.current = null;
        }
        if (changed && !record && controlledEdit.current?.edit !== next) {
            controlledEdit.current = null;
        }
        if (changed && record && value === undefined) {
            const { past } = history.current;
            const entries = past[past.length - 1]?.state.definition === definition ? past : [];
            // Ограничиваем историю сотней состояний; новая правка сбрасывает возможность повтора.
            history.current.past = [...entries, { state, selection: previousSelection }].slice(-100);
            history.current.future = [];
        }

        lastEdit.current = next;
        lastEditSelection.current = nextSelection;
        pendingSelection.current = nextSelection;
        setInternal(next);
        setSelection(nextSelection);

        if (!changed) {
            event.currentTarget.value = showTemplate ? state.maskedValue : state.visibleValue;
            return;
        }

        notify(next, event);
    };

    // Все способы редактирования проходят через один переход движка и общую фиксацию результата.
    const apply = (
        event: SyntheticEvent<HTMLInputElement>,
        text: string,
        operation: 'insert' | 'backspace' | 'delete' = 'insert',
        range = readSelection(event.currentTarget),
    ) => {
        const result = editMask(state, range, text, operation);
        commit(result.state, result.selection, event, true, range);
    };

    // Обрабатываем уже выполненный нативный ввод, включая мобильные клавиатуры и автозаполнение.
    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        if (props.disabled || props.readOnly) {
            return;
        }

        const { inputType } = event.nativeEvent as InputEvent;
        if (composing.current || inputType === 'insertCompositionText') {
            if (composing.current) {
                setCompositionValue(event.currentTarget.value);
            }
            return;
        }
        if (skipCompositionChange.current) {
            skipCompositionChange.current = false;
            return;
        }

        if (!definition.active && !definition.format) {
            commit(parseMaskValue(definition, event.currentTarget.value), readSelection(event.currentTarget), event);
            return;
        }

        // Восстанавливаем вставленный текст и заменённый диапазон по предыдущей и новой строке.
        const edit = getInputEdit(displayValue, event.currentTarget.value, event.currentTarget.selectionStart);
        // Удаление без выделения передаём отдельной операцией, чтобы сохранить разделители и каретку.
        if (
            definition.active &&
            selection.start === selection.end &&
            (inputType === 'deleteContentBackward' || inputType === 'deleteContentForward')
        ) {
            const backward = inputType === 'deleteContentBackward';
            const position = backward ? edit.selection.end : edit.selection.start;
            apply(event, '', backward ? 'backspace' : 'delete', { start: position, end: position });
            return;
        }
        apply(event, edit.input, 'insert', edit.selection);
    };

    // Отмена и повтор восстанавливают вместе значение и выделение из соответствующей части истории.
    const restoreHistory = (event: KeyboardEvent<HTMLInputElement>) => {
        event.preventDefault();
        const redo = event.key.toLowerCase() === 'y' || event.shiftKey;
        const source = redo ? history.current.future : history.current.past;
        const previous = source[source.length - 1];
        if (previous?.state.definition !== definition) {
            return;
        }

        const current = { state, selection: readSelection(event.currentTarget) };
        if (value !== undefined) {
            controlledEdit.current = {
                edit: previous.state,
                previous: current,
                operation: redo ? 'redo' : 'undo',
            };
            commit(previous.state, previous.selection, event, false);
            return;
        }

        source.pop();
        const target = redo ? history.current.past : history.current.future;
        target.push(current);
        commit(previous.state, previous.selection, event, false);
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        props.onKeyDown?.(event);
        // Учитываем отмену события потребителем и не перехватываем Alt-комбинации.
        if (
            event.defaultPrevented ||
            props.disabled ||
            props.readOnly ||
            event.altKey ||
            composing.current ||
            event.nativeEvent.isComposing ||
            event.keyCode === 229
        ) {
            return;
        }
        if (!definition.active && !definition.format) {
            return;
        }

        const modified = event.ctrlKey || event.metaKey;
        // Отмену и повтор выполняем по собственной истории значений и выделений.
        if (modified && ['z', 'y'].includes(event.key.toLowerCase())) {
            restoreHistory(event);
            return;
        }

        if (modified) {
            return;
        }

        // Backspace и Delete меняют редактируемые позиции; навигация без Shift пропускает разделители.
        if (event.key === 'Backspace' || event.key === 'Delete') {
            event.preventDefault();
            apply(event, '', event.key === 'Backspace' ? 'backspace' : 'delete');
            return;
        }
        if (!definition.active || event.shiftKey || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
            return;
        }

        event.preventDefault();
        const position = getCaretPosition(state, readSelection(event.currentTarget), event.key);
        writeSelection(event.currentTarget, { start: position, end: position });
        setSelection({ start: position, end: position });
    };

    // При доступном beforeinput применяем операцию до нативного изменения строки.
    const handleBeforeInput = (event: FormEvent<HTMLInputElement>) => {
        props.onBeforeInput?.(event);
        if (
            event.defaultPrevented ||
            props.disabled ||
            props.readOnly ||
            skipCompositionChange.current ||
            (!definition.active && !definition.format)
        ) {
            return;
        }

        const native = event.nativeEvent as InputEvent;
        if (composing.current || native.isComposing || native.inputType === 'insertCompositionText') {
            return;
        }
        const data = (event as FormEvent<HTMLInputElement> & { data?: string }).data ?? native.data;
        if (typeof data === 'string' && data.length) {
            event.preventDefault();
            apply(event, data);
            return;
        }
        if (native.inputType !== 'deleteContentBackward' && native.inputType !== 'deleteContentForward') {
            return;
        }

        event.preventDefault();
        apply(event, '', native.inputType === 'deleteContentBackward' ? 'backspace' : 'delete');
    };

    const handleCompositionStart = (event: CompositionEvent<HTMLInputElement>) => {
        props.onCompositionStart?.(event);
        if (!event.defaultPrevented) {
            composing.current = true;
            setCompositionValue(event.currentTarget.value);
        }
    };

    const handleCompositionEnd = (event: CompositionEvent<HTMLInputElement>) => {
        props.onCompositionEnd?.(event);
        composing.current = false;
        setCompositionValue(null);
        if (event.defaultPrevented || props.disabled || props.readOnly) {
            return;
        }

        skipCompositionChange.current = true;
        queueMicrotask(() => {
            skipCompositionChange.current = false;
        });

        if (!definition.active && !definition.format) {
            commit(parseMaskValue(definition, event.currentTarget.value), readSelection(event.currentTarget), event);
            return;
        }

        const edit = getInputEdit(displayValue, event.currentTarget.value, event.currentTarget.selectionStart);
        apply(event, edit.input, 'insert', edit.selection);
    };

    // При фокусе показываем направляющую и ставим каретку после данных; при уходе снимаем подсветку выделения.
    const handleFocus = (event: FocusEvent<HTMLInputElement>) => {
        setFocused(true);
        const end = caretEnd(state);
        pendingSelection.current = { start: end, end };
        props.onFocus?.(event);
    };

    const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
        setFocused(false);
        composing.current = false;
        setCompositionValue(null);
        justFocused.current = false;
        setSelection({ start: 0, end: 0 });
        props.onBlur?.(event);
    };

    // Ограничиваем нативное выделение допустимой областью и обновляем его визуальное представление.
    const handleSelect = (event: SyntheticEvent<HTMLInputElement>) => {
        props.onSelect?.(event);
        if (!definition.active || event.defaultPrevented || composing.current) {
            return;
        }
        const current = readSelection(event.currentTarget);
        const next = { ...current, ...clampSelection(state, current) };
        writeSelection(event.currentTarget, next);
        setSelection((current) => (current.start === next.start && current.end === next.end ? current : next));
    };

    // Первый клик ставит каретку после данных; последующие сохраняют выбранную пользователем позицию.
    const handleMouseUp = (event: MouseEvent<HTMLInputElement>) => {
        props.onMouseUp?.(event);
        if (!definition.active || event.defaultPrevented) {
            return;
        }
        if (justFocused.current) {
            justFocused.current = false;
            const end = caretEnd(state);
            writeSelection(event.currentTarget, { start: end, end });
        }
        handleSelect(event);
    };

    // Уточняем выделение после двойного клика, оставляя в его границах только введённые символы группы.
    const handleDoubleClick = (event: MouseEvent<HTMLInputElement>) => {
        props.onDoubleClick?.(event);
        if (event.defaultPrevented || !definition.active) {
            return;
        }
        justFocused.current = false;
        const range = readSelection(event.currentTarget);
        const selected = state.segments.filter(
            (segment) => segment.kind === 'value' && segment.end > range.start && segment.start < range.end,
        );
        if (!selected.length) {
            return;
        }

        const next = { start: selected[0].start, end: selected[selected.length - 1].end };
        writeSelection(event.currentTarget, next);
        setSelection(next);
    };

    // Вставку из буфера применяем к текущему выделению через те же правила, что и обычный ввод.
    const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
        props.onPaste?.(event);
        if (event.defaultPrevented || props.disabled || props.readOnly || (!definition.active && !definition.format)) {
            return;
        }

        event.preventDefault();
        const text = event.clipboardData.getData('text/plain') || event.clipboardData.getData('Text');
        if (!text) {
            return;
        }

        apply(event, text);
    };
    // Для копирования маски собираем только целиком выделенные значения без разделителей и направляющей.
    const selectedText = (element: HTMLInputElement) => {
        const range = readSelection(element);
        return state.segments
            .filter((segment) => segment.kind === 'value' && segment.start >= range.start && segment.end <= range.end)
            .map((segment) => segment.text)
            .join('');
    };

    // В режиме шаблона заменяем нативное копирование очищенным текстом выделения.
    const handleCopy = (event: ClipboardEvent<HTMLInputElement>) => {
        props.onCopy?.(event);
        if (event.defaultPrevented || !definition.active) {
            return;
        }

        const range = readSelection(event.currentTarget);
        if (range.start === range.end) {
            return;
        }

        event.preventDefault();
        const text = selectedText(event.currentTarget);
        if (!text) {
            return;
        }

        event.clipboardData.setData('text/plain', text);
    };

    // Вырезание сначала заполняет буфер, затем удаляет выбранный диапазон общей операцией движка.
    const handleCut = (event: ClipboardEvent<HTMLInputElement>) => {
        props.onCut?.(event);
        if (event.defaultPrevented || props.disabled || props.readOnly || (!definition.active && !definition.format)) {
            return;
        }
        const range = readSelection(event.currentTarget);

        if (range.start === range.end) {
            return;
        }
        event.preventDefault();
        event.clipboardData.setData(
            'text/plain',
            definition.active ? selectedText(event.currentTarget) : state.visibleValue.slice(range.start, range.end),
        );

        apply(event, '', 'delete', range);
    };

    // Возвращаем данные декоративного слоя и свойства нативного поля для композиции с Input.
    return {
        segments,
        selection,
        scrollLeft,
        active: definition.active,
        composing: compositionValue !== null,
        inputProps: {
            ...inputProps,
            value: compositionValue ?? displayValue,
            onChange: handleChange,
            onBeforeInput: handleBeforeInput,
            onCompositionStart: handleCompositionStart,
            onCompositionEnd: handleCompositionEnd,
            onKeyDown: handleKeyDown,
            onFocus: handleFocus,
            onBlur: handleBlur,
            onSelect: handleSelect,
            onMouseDown: (event: MouseEvent<HTMLInputElement>) => {
                props.onMouseDown?.(event);
                // Запоминаем клик, который впервые переводит фокус в поле, до нативного события focus.
                if (event.defaultPrevented) {
                    return;
                }

                justFocused.current = event.currentTarget !== event.currentTarget.ownerDocument.activeElement;
            },
            onMouseUp: handleMouseUp,
            onDoubleClick: handleDoubleClick,
            onPaste: handlePaste,
            onCopy: handleCopy,
            onCut: handleCut,
            onScroll: (event: UIEvent<HTMLInputElement>) => {
                // Декоративные сегменты прокручиваются вместе с текстом нативного поля.
                setScrollLeft(event.currentTarget.scrollLeft);
                props.onScroll?.(event);
            },
        },
    };
};
