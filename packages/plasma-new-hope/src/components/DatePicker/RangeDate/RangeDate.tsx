import React, { createRef, forwardRef, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import cls from 'classnames';
import type {
    KeyboardEvent,
    FocusEvent,
    FocusEventHandler,
    MutableRefObject,
    Ref,
    SyntheticEvent,
    SetStateAction,
} from 'react';
import type { RootProps } from 'src/engines';
import { noop } from 'src/utils';
import { customDayjs } from 'src/utils/datejs';

import { getDateFormatDelimiter } from '../utils/dateHelper';
import { useDatePicker } from '../hooks/useDatePicker';
import type { BaseCallbackKeyboardInstance, RangeInputRefs } from '../../Range/Range.types';
import { classes } from '../DatePicker.tokens';
import { keys, useKeyNavigation } from '../hooks/useKeyboardNavigation';
import { InputHidden } from '../DatePickerBase.styles';
import { getSortedValues } from '../../Calendar/utils';
import type { DateInfo, DateType } from '../../Calendar/Calendar.types';
import { getFormattedDates, invokeOnCommitDate, resolveStretched } from '../utils';

import type { DatePickerRangeProps, RootDatePickerRangeProps } from './RangeDate.types';
import { base as sizeCSS } from './variations/_size/base';
import { base as viewCSS } from './variations/_view/base';
import { base as hintViewCSS } from './variations/_hint-view/base';
import { base as hintSizeCSS } from './variations/_hint-size/base';
import { base as eventTooltipSizeCSS } from './variations/_tooltip-size/base';
import { base as disabledCSS } from './variations/_disabled/base';
import { base as readOnlyCSS } from './variations/_readonly/base';
import { StyledRange, base } from './RangeDate.styles';
import { RangeDatePopover } from './RangeDatePopover/RangeDatePopover';
import { RootWrapperProps } from './RangeDatePopover/RangeDatePopover.types';

export const datePickerRangeRoot = (Root: RootProps<HTMLDivElement, RootDatePickerRangeProps>) =>
    forwardRef<RangeInputRefs, DatePickerRangeProps>(
        (
            {
                className,
                name,
                autoComplete,

                // controlled
                isDoubleCalendar = false,
                isCalendarPositionedByInput = false,
                opened: outerOpened,

                value: outerValue,
                defaultFirstDate = '',
                defaultSecondDate = '',
                preserveInvalidOnBlur,
                disableMinMaxValidation = false,

                // variations
                view,
                size,
                readOnly = false,
                disabled = false,
                appearance,
                hasClearDivider,
                stretched,

                firstValueError,
                secondValueError,
                firstValueSuccess,
                secondValueSuccess,
                firstValueEdited,
                secondValueEdited,

                // layout
                required,
                requiredPlacement = 'right',
                hasRequiredIndicator = false,
                label,
                titleCaption,
                leftHelper,
                contentLeft,
                contentRight,
                dividerVariant = 'dash',
                dividerIcon,
                firstPlaceholder,
                secondPlaceholder,
                firstTextfieldContentLeft,
                firstTextfieldContentRight,
                secondTextfieldContentLeft,
                secondTextfieldContentRight,
                firstTextfieldTextBefore,
                secondTextfieldTextBefore,
                firstTextfieldTextAfter,
                secondTextfieldTextAfter,

                // hint
                hintTrigger = 'hover',
                hintText,
                hintView = 'default',
                hintSize = 'm',
                hintTargetIcon,
                hintTargetPlacement = 'outer',
                hintPlacement = 'auto',
                hintHasArrow,
                hintOffset = [0, 0],
                hintWidth,
                hintContentLeft,

                // popover-container
                frame = 'document',
                usePortal = false,
                zIndex,
                placement = ['top', 'bottom'],
                closeOnOverlayClick = true,
                closeOnEsc = true,
                closeAfterDateSelect = true,
                offset,
                disableFlip,

                // calendar
                format = 'DD.MM.YYYY',
                lang = 'ru',
                maskWithFormat,
                min,
                max,
                renderFromDate,
                includeEdgeDates = false,
                eventTooltipOptions,
                eventList,
                disabledList,
                eventMonthList,
                disabledMonthList,
                eventQuarterList,
                disabledQuarterList,
                quarterNames,
                eventYearList,
                disabledYearList,
                type = 'Days',
                periodSelectorAlign,

                calendarContainerWidth,
                calendarContainerHeight,

                dateShortcuts,
                dateShortcutsPlacement = 'left',
                dateShortcutsWidth,

                onToggle,

                onChange,
                onChangeFirstValue,
                onChangeSecondValue,
                onChangeVisibleDate,

                onCommitFirstDate,
                onCommitSecondDate,

                onFocusFirstTextfield,
                onFocusSecondTextfield,
                onBlurFirstTextfield,
                onBlurSecondTextfield,

                ...rest
            },
            ref,
        ) => {
            const { field: isFieldStretched, dropdown: isDropdownStretched } = resolveStretched(stretched);
            const rangeRef = ref && 'current' in ref ? ref : createRef<RangeInputRefs>();
            const rootRef = useRef<HTMLDivElement | null>(null);

            const innerRefFirst = useRef<HTMLInputElement>(null);
            const innerRefSecond = useRef<HTMLInputElement>(null);
            const firstTextfieldInputWrapperRef = useRef<HTMLDivElement>(null);
            const secondTextfieldInputWrapperRef = useRef<HTMLDivElement>(null);

            const [firstInputRef, setFirstInputRef] = useState<MutableRefObject<HTMLInputElement | null> | undefined>(
                rangeRef?.current?.firstTextField(),
            );
            const [secondInputRef, setSecondInputRef] = useState<MutableRefObject<HTMLInputElement | null> | undefined>(
                rangeRef?.current?.secondTextField(),
            );

            const [isInnerOpen, setIsInnerOpen] = useState(false);
            const openedValue = outerOpened ?? isInnerOpen;

            const dateFormatDelimiter = getDateFormatDelimiter(format);
            const validationMin = disableMinMaxValidation ? undefined : min;
            const validationMax = disableMinMaxValidation ? undefined : max;

            const [startInnerDate, setStartInnerDate] = useState<string | DateType>(defaultFirstDate || '');
            const startDateValue = outerValue?.[0] ?? startInnerDate;

            const startInitialValues = getFormattedDates({
                value: startDateValue,
                delimiter: dateFormatDelimiter,
                lang,
                format,
                includeEdgeDates,
                min: validationMin,
                max: validationMax,
            });

            const [endInnerDate, setEndInnerDate] = useState<string | DateType>(defaultSecondDate || '');
            const endDateValue = outerValue?.[1] ?? endInnerDate;

            const endInitialValues = getFormattedDates({
                value: endDateValue,
                delimiter: dateFormatDelimiter,
                lang,
                format,
                includeEdgeDates,
                min: validationMin,
                max: validationMax,
            });

            const [correctStartDates, setCorrectStartDates] = useState({
                calendar: startInitialValues.originalDate,
                input: startInitialValues.formattedDate,
            });
            const [correctEndDates, setCorrectEndDates] = useState({
                calendar: endInitialValues.originalDate,
                input: endInitialValues.formattedDate,
            });

            const calendarFirstValue: DateType = startInitialValues.originalDate;
            const inputFirstValue = startInitialValues.formattedDate;

            const calendarSecondValue: DateType = endInitialValues.originalDate;
            const inputSecondValue = endInitialValues.formattedDate;

            const fullDateEntered = Boolean(calendarFirstValue && calendarSecondValue);

            const [secondTextFieldClicked, setSecondTextFieldClicked] = useState(false);
            const shouldPositionCalendarByInput = isCalendarPositionedByInput && !isDoubleCalendar;
            const activeInputWrapperRef = secondTextFieldClicked
                ? secondTextfieldInputWrapperRef
                : firstTextfieldInputWrapperRef;

            const isSameMonth = Boolean(
                fullDateEntered && customDayjs(calendarFirstValue).isSame(calendarSecondValue, 'month'),
            );

            let calendarFocusedDate: DateType = calendarFirstValue;

            if (secondTextFieldClicked && calendarSecondValue) {
                const shouldShowPreviousMonth = Boolean(isDoubleCalendar && calendarFirstValue && !isSameMonth);

                calendarFocusedDate = shouldShowPreviousMonth
                    ? new Date(calendarSecondValue.getFullYear(), calendarSecondValue.getMonth() - 1, 1)
                    : calendarSecondValue;
            }

            const handleInputChange = (value: string) => {
                if (onChange) {
                    onChange({
                        target: {
                            value,
                            name,
                        },
                    });
                }
            };

            const setFirstInputValue = (value: SetStateAction<string | DateType>) => {
                setStartInnerDate(value);
                handleInputChange(`${value} - ${inputSecondValue}`);
            };

            const setSecondInputValue = (value: SetStateAction<string | DateType>) => {
                setEndInnerDate(value);
                handleInputChange(`${inputFirstValue} - ${value}`);
            };

            const commonUseDatePickerArgs = {
                format,
                lang,
                disabled,
                readOnly,
                maskWithFormat,
                name,
                type,
                min: validationMin,
                max: validationMax,
                includeEdgeDates,
                quarterNames,
                dateFormatDelimiter,
            };

            const {
                handleChangeValue: handleChangeFirstValue,
                handleCalendarPick: handleFirstCalendarPick,
                handleSearch: handleSearchFirst,
                updateExternalDate: updateExternalFirstDate,
                getQuarterInfo: getFirstQuarterInfo,
            } = useDatePicker({
                currentValue: inputFirstValue,
                valueError: firstValueError,
                valueSuccess: firstValueSuccess,
                valueEdited: firstValueEdited,
                ...commonUseDatePickerArgs,

                setCorrectDates: setCorrectStartDates,
                setInnerDate: setFirstInputValue,
                onChangeValue: onChangeFirstValue,
                onCommitDate: onCommitFirstDate,
            });

            const {
                handleChangeValue: handleChangeSecondValue,
                handleCalendarPick: handleSecondCalendarPick,
                handleSearch: handleSearchSecond,
                updateExternalDate: updateExternalSecondDate,
                getQuarterInfo: getSecondQuarterInfo,
            } = useDatePicker({
                currentValue: inputSecondValue,
                valueError: secondValueError,
                valueSuccess: secondValueSuccess,
                valueEdited: secondValueEdited,
                ...commonUseDatePickerArgs,

                setCorrectDates: setCorrectEndDates,
                setInnerDate: setSecondInputValue,
                onChangeValue: onChangeSecondValue,
                onCommitDate: onCommitSecondDate,
            });

            const handleToggle = (currentOpened: boolean, event?: SyntheticEvent | Event) => {
                if (disabled || readOnly) {
                    return;
                }

                const isCalendarOpen =
                    (firstInputRef?.current?.contains((event?.target as Node) || null) ||
                        secondInputRef?.current?.contains((event?.target as Node) || null)) &&
                    (event as KeyboardEvent<HTMLInputElement>)?.code !== keys.Escape
                        ? true
                        : currentOpened;

                if (!isCalendarOpen) {
                    setSecondTextFieldClicked(false);
                }

                if (onToggle) {
                    onToggle(isCalendarOpen, event);
                }

                setIsInnerOpen(isCalendarOpen);
            };

            const handleFocusFirstTextField = (event: FocusEvent<HTMLInputElement>) => {
                onFocusFirstTextfield?.(event);
                setSecondTextFieldClicked(false);
            };

            const handleFocusSecondTextField = (event: FocusEvent<HTMLInputElement>) => {
                onFocusSecondTextfield?.(event);
                setSecondTextFieldClicked(true);
            };

            const handleBlur = (
                event: FocusEvent<HTMLInputElement>,
                outerHandler?: FocusEventHandler<HTMLInputElement>,
            ) => {
                if (!inputFirstValue || !inputSecondValue || preserveInvalidOnBlur) {
                    outerHandler?.(event);
                    return;
                }

                const commonArgs = {
                    lang,
                    format,
                    includeEdgeDates,
                    min: validationMin,
                    max: validationMax,
                };

                let { originalDate: startOriginalDate } = getFormattedDates({
                    value: inputFirstValue,
                    delimiter: dateFormatDelimiter,
                    ...commonArgs,
                });

                let { originalDate: endOriginalDate } = getFormattedDates({
                    value: inputSecondValue,
                    delimiter: dateFormatDelimiter,
                    ...commonArgs,
                });

                if (!calendarFirstValue && correctStartDates.calendar) {
                    startOriginalDate = new Date(correctStartDates.calendar);
                }

                if (!calendarSecondValue && correctEndDates.calendar) {
                    endOriginalDate = new Date(correctEndDates.calendar);
                }

                const [startValue, endValue] = getSortedValues([startOriginalDate, endOriginalDate]);

                const {
                    formattedDate: formattedFirstDate,
                    originalDate: originalFirstDate,
                    isoDate: isoFirstDate,
                } = getFormattedDates({
                    value: startValue,
                    delimiter: dateFormatDelimiter,
                    ...commonArgs,
                });

                const {
                    formattedDate: formattedSecondDate,
                    originalDate: originalSecondDate,
                    isoDate: isoSecondDate,
                } = getFormattedDates({
                    value: endValue,
                    delimiter: dateFormatDelimiter,
                    ...commonArgs,
                });

                if (formattedFirstDate !== inputFirstValue) {
                    if (onChangeFirstValue) {
                        onChangeFirstValue(event, formattedFirstDate, originalFirstDate, isoFirstDate);
                    }

                    if (onCommitFirstDate) {
                        const dateInfo = originalFirstDate ? getFirstQuarterInfo(originalFirstDate) : undefined;

                        invokeOnCommitDate({
                            callback: onCommitFirstDate,
                            value: formattedFirstDate,
                            formattedValues: {
                                error: false,
                                success: true,
                                dateInfo,
                                originalDate: originalFirstDate,
                                isoDate: isoFirstDate,
                            },
                        });
                    }
                }

                if (formattedSecondDate !== inputSecondValue) {
                    if (onChangeSecondValue) {
                        onChangeSecondValue(event, formattedSecondDate, originalSecondDate, isoSecondDate);
                    }

                    if (onCommitSecondDate) {
                        const dateInfo = originalSecondDate ? getSecondQuarterInfo(originalSecondDate) : undefined;

                        invokeOnCommitDate({
                            callback: onCommitSecondDate,
                            value: formattedSecondDate,
                            formattedValues: {
                                error: false,
                                success: true,
                                dateInfo,
                                originalDate: originalSecondDate,
                                isoDate: isoSecondDate,
                            },
                        });
                    }
                }

                setFirstInputValue(startValue);
                setSecondInputValue(endValue);

                outerHandler?.(event);
            };

            const { onKeyDown } = useKeyNavigation({
                isCalendarOpen: openedValue,
                format,
                maskWithFormat,
                delimiter: dateFormatDelimiter,
                closeOnEsc,
                onToggle: handleToggle,
            });

            const handleShortcutDateSelect = (shortcutDate: [Date?, Date?]) => {
                handleFirstCalendarPick(shortcutDate[0]);
                handleSecondCalendarPick(shortcutDate[1]);
            };

            const handleChangeStartOfRange = (chosenDate: Date, dateInfo?: DateInfo) => {
                customDayjs.locale(lang);

                if (!calendarFirstValue && secondTextFieldClicked) {
                    handleSecondCalendarPick(chosenDate, dateInfo);
                    rangeRef?.current?.firstTextField()?.current?.focus();

                    return;
                }

                const prevValue = secondTextFieldClicked ? calendarFirstValue : calendarSecondValue;

                const [first, second] = getSortedValues([prevValue, chosenDate]);

                const firstFormatted = first ? customDayjs(first).format(format) : '';
                const secondFormatted = second ? customDayjs(second).format(format) : '';

                if (firstFormatted !== inputFirstValue) {
                    handleFirstCalendarPick(first, dateInfo);
                }

                if (secondFormatted !== inputSecondValue) {
                    handleSecondCalendarPick(second, dateInfo);
                }

                if (!firstValueError && !secondValueError && closeAfterDateSelect) {
                    handleToggle(false);
                }
            };

            const handleChangeCalendarValue = ([firstDate, secondDate]: [DateType, DateType], dateInfo?: DateInfo) => {
                /**
                 * NOTE: проверяем совпадает ли новая дата с предыдущей
                 * Если нет, то вызываем handle{First,Second}CalendarPick
                 */
                customDayjs.locale(lang);

                const firstFormatted = firstDate ? customDayjs(firstDate).format(format) : '';
                const secondFormatted = secondDate ? customDayjs(secondDate).format(format) : '';

                if (firstFormatted !== inputFirstValue) {
                    handleFirstCalendarPick(firstDate, dateInfo);
                }

                if (secondFormatted !== inputSecondValue) {
                    handleSecondCalendarPick(secondDate, dateInfo);
                }

                if (firstDate && secondDate && !firstValueError && !secondValueError && closeAfterDateSelect) {
                    handleToggle(false);
                }
            };

            const handleSearchFirstValue: BaseCallbackKeyboardInstance = (_, date) => {
                handleSearchFirst(String(date));
                if (!calendarSecondValue || secondValueError) {
                    rangeRef?.current?.secondTextField()?.current?.focus();
                }
            };

            const handleSearchSecondValue: BaseCallbackKeyboardInstance = (_, date) => {
                handleSearchSecond(String(date));
                if (!calendarFirstValue || firstValueError) {
                    rangeRef?.current?.firstTextField()?.current?.focus();
                }
            };

            const handleCalendarSingleValueChange = (chosenDate: Date, dateInfo?: DateInfo) => {
                if (secondTextFieldClicked) {
                    handleSecondCalendarPick(chosenDate, dateInfo);
                    rangeRef?.current?.firstTextField()?.current?.focus();
                } else {
                    handleFirstCalendarPick(chosenDate, dateInfo);
                    rangeRef?.current?.secondTextField()?.current?.focus();
                }
            };

            const handleBlurFirstTextfield = (event: FocusEvent<HTMLInputElement>) =>
                handleBlur(event, onBlurFirstTextfield);

            const handleBlurSecondTextfield = (event: FocusEvent<HTMLInputElement>) =>
                handleBlur(event, onBlurSecondTextfield);

            const renderRange = (inputWrapperRef: Ref<HTMLElement>) => (
                <>
                    {/* TODO https://github.com/salute-developers/plasma/issues/1227
                    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
                    //@ts-ignore */}
                    <StyledRange
                        size={size}
                        ref={rangeRef}
                        _onFieldClick={(event: React.MouseEvent<HTMLDivElement>) => handleToggle(true, event)}
                        _onContentClick={(event: React.MouseEvent<HTMLDivElement>) => {
                            if (disabled || readOnly) {
                                return;
                            }

                            firstInputRef?.current?.focus();
                            setSecondTextFieldClicked(false);
                            handleToggle(true, event);
                        }}
                        inputWrapperRef={inputWrapperRef as Ref<HTMLDivElement>}
                        firstTextfieldInputWrapperRef={
                            shouldPositionCalendarByInput ? firstTextfieldInputWrapperRef : undefined
                        }
                        secondTextfieldInputWrapperRef={
                            shouldPositionCalendarByInput ? secondTextfieldInputWrapperRef : undefined
                        }
                        autoComplete={autoComplete}
                        dividerIcon={dividerIcon}
                        dividerVariant={dividerVariant}
                        label={label}
                        titleCaption={titleCaption}
                        leftHelper={leftHelper}
                        required={required}
                        requiredIndicatorPlacement={requiredPlacement}
                        hasRequiredIndicator={hasRequiredIndicator}
                        disabled={disabled}
                        readOnly={!disabled && readOnly}
                        firstPlaceholder={firstPlaceholder}
                        secondPlaceholder={secondPlaceholder}
                        contentLeft={contentLeft}
                        contentRight={contentRight}
                        firstTextfieldTextBefore={firstTextfieldTextBefore}
                        secondTextfieldTextBefore={secondTextfieldTextBefore}
                        firstTextfieldTextAfter={firstTextfieldTextAfter}
                        secondTextfieldTextAfter={secondTextfieldTextAfter}
                        firstTextfieldContentLeft={firstTextfieldContentLeft}
                        firstTextfieldContentRight={firstTextfieldContentRight}
                        secondTextfieldContentLeft={secondTextfieldContentLeft}
                        secondTextfieldContentRight={secondTextfieldContentRight}
                        firstValue={inputFirstValue}
                        secondValue={inputSecondValue}
                        firstValueError={firstValueError}
                        secondValueError={secondValueError}
                        firstValueSuccess={firstValueSuccess}
                        secondValueSuccess={secondValueSuccess}
                        firstValueEdited={firstValueEdited}
                        secondValueEdited={secondValueEdited}
                        onChangeFirstValue={handleChangeFirstValue}
                        onChangeSecondValue={handleChangeSecondValue}
                        name={name}
                        onSearchFirstValue={handleSearchFirstValue}
                        onSearchSecondValue={handleSearchSecondValue}
                        onFocusFirstTextfield={handleFocusFirstTextField}
                        onFocusSecondTextfield={handleFocusSecondTextField}
                        onBlurFirstTextfield={handleBlurFirstTextfield}
                        onBlurSecondTextfield={handleBlurSecondTextfield}
                        onKeyDown={onKeyDown}
                        appearance={appearance}
                        hasClearDivider={hasClearDivider}
                        hintText={hintText}
                        hintView={hintView}
                        hintSize={hintSize}
                        hintTrigger={hintTrigger}
                        hintTargetIcon={hintTargetIcon}
                        hintPlacement={hintPlacement}
                        hintTargetPlacement={hintTargetPlacement}
                        hintHasArrow={hintHasArrow}
                        hintOffset={hintOffset}
                        hintWidth={hintWidth}
                        hintContentLeft={hintContentLeft}
                    />
                </>
            );

            useEffect(() => {
                setFirstInputRef(rangeRef.current?.firstTextField());
                setSecondInputRef(rangeRef.current?.secondTextField());
            }, [rangeRef.current]);

            useLayoutEffect(() => {
                if (!startDateValue) {
                    updateExternalFirstDate(defaultFirstDate);
                }
            }, [defaultFirstDate, format, lang]);

            useLayoutEffect(() => {
                if (!endDateValue) {
                    updateExternalSecondDate(defaultSecondDate);
                }
            }, [defaultSecondDate, format, lang]);

            useLayoutEffect(() => {
                if (outerValue !== undefined && !outerValue?.[0]) {
                    setStartInnerDate('');
                    setCorrectStartDates({ calendar: undefined, input: '' });
                }
            }, [outerValue?.[0]]);

            useLayoutEffect(() => {
                if (outerValue !== undefined && !outerValue?.[1]) {
                    setEndInnerDate('');
                    setCorrectEndDates({ calendar: undefined, input: '' });
                }
            }, [outerValue?.[1]]);

            const RootWrapper = useCallback<RootWrapperProps>(
                forwardRef(({ children, className: rootWrapperClassName, onClick }, rootWrapperRef) => (
                    <Root
                        ref={rootWrapperRef}
                        view={view}
                        size={size}
                        eventTooltipSize={eventTooltipOptions?.size}
                        className={rootWrapperClassName}
                        disabled={disabled}
                        readOnly={!disabled && readOnly}
                        onClick={onClick}
                    >
                        {children}
                    </Root>
                )),
                [view, size, disabled, readOnly],
            );

            return (
                <Root
                    ref={rootRef}
                    view={view}
                    size={size}
                    eventTooltipSize={eventTooltipOptions?.size}
                    className={cls(classes.datePickerRoot, className, {
                        [classes.datePickerstretched]: isFieldStretched,
                    })}
                    disabled={disabled}
                    readOnly={!disabled && readOnly}
                    {...(hintText && {
                        hintView,
                        hintSize,
                    })}
                    {...rest}
                >
                    <RangeDatePopover
                        calendarValue={[calendarFirstValue, calendarSecondValue]}
                        calendarFocusedDate={calendarFocusedDate}
                        target={renderRange}
                        referenceRef={shouldPositionCalendarByInput ? activeInputWrapperRef : undefined}
                        opened={openedValue}
                        includeEdgeDates={includeEdgeDates}
                        eventTooltipOptions={eventTooltipOptions}
                        eventList={eventList}
                        disabledList={disabledList}
                        eventMonthList={eventMonthList}
                        disabledMonthList={disabledMonthList}
                        eventQuarterList={eventQuarterList}
                        disabledQuarterList={disabledQuarterList}
                        quarterNames={quarterNames}
                        eventYearList={eventYearList}
                        disabledYearList={disabledYearList}
                        min={min}
                        max={max}
                        renderFromDate={renderFromDate}
                        frame={frame}
                        usePortal={usePortal}
                        zIndex={zIndex}
                        placement={placement}
                        closeOnOverlayClick={closeOnOverlayClick}
                        closeOnEsc={closeOnEsc}
                        offset={offset}
                        stretched={isDropdownStretched}
                        calendarContainerWidth={calendarContainerWidth}
                        calendarContainerHeight={calendarContainerHeight}
                        type={type}
                        periodSelectorAlign={periodSelectorAlign}
                        onChangeVisibleDate={onChangeVisibleDate}
                        onToggle={handleToggle}
                        lang={lang}
                        isDoubleCalendar={isDoubleCalendar}
                        rootWrapper={RootWrapper}
                        onChangeStartOfRange={handleChangeStartOfRange}
                        onChangeValue={handleChangeCalendarValue}
                        onChangeSingleValue={handleCalendarSingleValueChange}
                        setIsInnerOpen={setIsInnerOpen}
                        dateShortcuts={dateShortcuts}
                        dateShortcutsPlacement={dateShortcutsPlacement}
                        dateShortcutsWidth={dateShortcutsWidth}
                        disableFlip={disableFlip}
                        onShortcutDateSelect={handleShortcutDateSelect}
                    />
                    <InputHidden
                        name={name}
                        type="hidden"
                        datatype="datepicker-double"
                        data-datepicker="from"
                        value={inputFirstValue}
                        ref={innerRefFirst}
                        {...noop}
                    />
                    <InputHidden
                        name={name}
                        type="hidden"
                        datatype="datepicker-double"
                        data-datepicker="to"
                        value={inputSecondValue}
                        ref={innerRefSecond}
                        {...noop}
                    />
                </Root>
            );
        },
    );

export const datePickerRangeConfig = {
    name: 'DatePickerRange',
    tag: 'div',
    layout: datePickerRangeRoot,
    base,
    variations: {
        view: {
            css: viewCSS,
        },
        size: {
            css: sizeCSS,
        },
        eventTooltipSize: {
            css: eventTooltipSizeCSS,
        },
        hintView: {
            css: hintViewCSS,
        },
        hintSize: {
            css: hintSizeCSS,
        },
        disabled: {
            css: disabledCSS,
            attrs: true,
        },
        readOnly: {
            css: readOnlyCSS,
            attrs: true,
        },
    },
    defaults: {
        size: 'm',
        view: 'default',
        eventTooltipSizeCSS: 'm',
    },
};
