import React, { forwardRef, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { MouseEvent, SyntheticEvent, KeyboardEvent } from 'react';
import cls from 'classnames';
import type { RootProps } from 'src/engines';
import { useForkRef } from 'src/hooks';

import { getCalendarContainerSize, resolveStretched } from '../DatePicker/utils';
import { getMeridiemTextAfter } from '../TimePickerGrid/utils';

import type { DateTimePickerProps, DateTimePickerRootProps } from './DateTimePicker.types';
import { base, CalendarContainerOverlay, LeftHelper } from './DateTimePicker.styles';
import { base as sizeCSS } from './variations/_size/base';
import { base as viewCSS } from './variations/_view/base';
import { base as hintViewCSS } from './variations/_hint-view/base';
import { base as hintSizeCSS } from './variations/_hint-size/base';
import { base as eventTooltipSizeCSS } from './variations/_tooltip-size/base';
import { base as disabledCSS } from './variations/_disabled/base';
import { base as readOnlyCSS } from './variations/_readonly/base';
import { CalendarGrid, DateShortcutList, Input, Popover, StyledSeparator, TimeGrid } from './ui';
import { classes } from './DateTimePicker.tokens';
import { useDateTimePicker } from './hooks/useDateTimePicker';
import { useKeyNavigation } from './hooks/useKeyboardNavigation';
import { getCalendarEdgeDates } from './utils';

// changes to start tests
export const dateTimePickerRoot = (Root: RootProps<HTMLDivElement, DateTimePickerRootProps>) =>
    forwardRef<HTMLInputElement, DateTimePickerProps>(
        (
            {
                className,

                value: outerValue,
                defaultDate = '',

                // variation props
                size,
                view,
                readOnly = false,
                disabled = false,
                appearance,
                hasClearDivider,

                // popover props
                opened: outerOpened,
                placement = ['top', 'bottom'],
                offset,
                frame = 'document',
                zIndex,
                closeOnOverlayClick = true,
                closeOnEsc = true,
                usePortal = false,

                // calendar props
                type = 'Days',
                lang = 'ru',
                periodSelectorAlign,
                dateFormat = 'DD.MM.YYYY',
                timeFormat = 'HH:mm:ss',
                dateTimeSeparator = ' ',
                maskWithFormat,
                hasTimeFormat = false,
                min,
                max,
                renderFromDate,
                includeEdgeDates,
                isDouble,
                dateOnTimeSelectOnly,

                dateShortcuts,
                dateShortcutsPlacement = 'left',
                dateShortcutsWidth,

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

                calendarContainerWidth,
                calendarContainerHeight,
                stretched,

                // input props
                label,
                labelPlacement = 'outer',
                titleCaption,
                keepPlaceholder,
                requiredPlacement = 'right',
                required = false,
                hasRequiredIndicator = false,
                preserveInvalidOnBlur,
                placeholder,
                valueError,
                valueSuccess,
                valueEdited,
                leftHelper,
                contentLeft,
                contentRight,
                textBefore,
                textAfter,
                autoComplete,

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

                // callbacks
                onChangeVisibleDate,
                onChangeValue,
                onCommitDate,
                onToggle,
                onFocus,
                onBlur,

                ...rest
            },
            ref,
        ) => {
            const inputRef = useRef<HTMLInputElement | null>(null);
            const inputInnerRef = useForkRef(inputRef, ref);
            const { field: isFieldStretched, dropdown: isDropdownStretched } = resolveStretched(stretched);

            const calendarContainerWidthValue = getCalendarContainerSize(calendarContainerWidth, isDropdownStretched);
            const calendarContainerHeightValue = getCalendarContainerSize(calendarContainerHeight, isDropdownStretched);

            const calendarOverlayRef = useRef<HTMLDivElement | null>(null);
            const [isInnerOpen, setIsInnerOpen] = useState(false);
            const openedValue = outerOpened ?? isInnerOpen;

            const { calendarMin, calendarMax } = useMemo(() => getCalendarEdgeDates(min, max, type, includeEdgeDates), [
                min,
                max,
                type,
                includeEdgeDates,
            ]);

            const {
                format,
                dateVisibleValue,
                calendarGridValue,
                inputValue,
                meridiem,
                timeVisibleValue,
                timeColumnsCount,
                errorClass,
                successClass,
                editedClass,
                handleChangeValue,
                handleSearch,
                handleBlur,
                handleCalendarPick,
                handleTimePick,
                updateExternalDate,
                isDateEqualEdge,
            } = useDateTimePicker({
                inputRef,
                outerValue,
                valueError,
                valueSuccess,
                valueEdited,
                type,
                lang,
                disabled,
                readOnly,
                maskWithFormat,
                dateTimeSeparator,
                dateFormat,
                timeFormat,
                max,
                min,
                includeEdgeDates,
                quarterNames,
                dateOnTimeSelectOnly,
                hasTimeFormat,

                onChangeValue,
                onCommitDate,
                onBlur,
            });

            const handleCalendarOverlayClick = (event: MouseEvent<HTMLDivElement>) => {
                if (disabled || readOnly) {
                    return;
                }

                event.stopPropagation();

                if (isInnerOpen && isDropdownStretched && event.target === calendarOverlayRef?.current) {
                    setIsInnerOpen(false);

                    if (onToggle) {
                        onToggle(false, event);
                    }
                }
            };

            const handleToggle = (innerOpened: boolean, event?: SyntheticEvent | Event) => {
                if (disabled || readOnly) {
                    return;
                }

                const isCalendarOpen =
                    event?.target === inputRef?.current && (event as KeyboardEvent<HTMLInputElement>).code !== 'Escape'
                        ? true
                        : innerOpened;

                if (onToggle) {
                    onToggle(isCalendarOpen, event);
                }

                setIsInnerOpen(isCalendarOpen);
            };

            const { onKeyDown } = useKeyNavigation({
                opened: isInnerOpen,
                closeOnEsc,
                onToggle: handleToggle,
            });

            useEffect(() => {
                if (disabled || readOnly) {
                    setIsInnerOpen(false);

                    if (onToggle) {
                        onToggle(false);
                    }
                }
            }, [disabled, readOnly]);

            useLayoutEffect(() => {
                if (!dateVisibleValue) {
                    updateExternalDate(defaultDate);
                }
            }, [defaultDate, format, lang]);

            return (
                <Root
                    view={view}
                    size={size}
                    className={cls(classes.root, className, {
                        [classes.stretched]: isFieldStretched,
                    })}
                    disabled={disabled}
                    readOnly={!disabled && readOnly}
                    eventTooltipSize={eventTooltipOptions?.size}
                    {...(hintText && {
                        hintView,
                        hintSize,
                    })}
                >
                    <Popover
                        target={
                            <Input
                                ref={inputInnerRef}
                                className={cls(errorClass, successClass, editedClass)}
                                value={inputValue}
                                size={size}
                                label={label}
                                labelPlacement={labelPlacement}
                                titleCaption={titleCaption}
                                keepPlaceholder={keepPlaceholder}
                                requiredPlacement={requiredPlacement}
                                required={required}
                                hasRequiredIndicator={hasRequiredIndicator}
                                preserveInvalidOnBlur={preserveInvalidOnBlur}
                                placeholder={placeholder}
                                valueError={valueError}
                                valueSuccess={valueSuccess}
                                valueEdited={valueEdited}
                                contentLeft={contentLeft}
                                contentRight={contentRight}
                                textBefore={textBefore}
                                textAfter={getMeridiemTextAfter(meridiem, textAfter)}
                                autoComplete={autoComplete}
                                readOnly={readOnly}
                                disabled={disabled}
                                hasClearDivider={appearance === 'clear' && hasClearDivider}
                                onChange={handleChangeValue}
                                onSearch={(e) => handleSearch(e?.currentTarget?.value)}
                                onFocus={onFocus}
                                onBlur={handleBlur}
                                onKeyDown={onKeyDown}
                                {...(hintText
                                    ? {
                                          hintText,
                                          hintView,
                                          hintSize,
                                          hintTrigger,
                                          hintTargetIcon,
                                          hintPlacement,
                                          hintHasArrow,
                                          hintOffset,
                                          hintWidth,
                                          hintContentLeft,
                                          hintTargetPlacement,
                                      }
                                    : { hintText: undefined })}
                                {...rest}
                            />
                        }
                        opened={openedValue}
                        usePortal={usePortal}
                        frame={frame}
                        offset={offset}
                        placement={placement}
                        closeOnOverlayClick={closeOnOverlayClick}
                        closeOnEsc={closeOnEsc}
                        zIndex={zIndex}
                        calendarContainerWidth={calendarContainerWidth}
                        calendarContainerHeight={calendarContainerHeight}
                        stretched={isDropdownStretched}
                        onToggle={handleToggle}
                    >
                        <CalendarContainerOverlay ref={calendarOverlayRef} onClick={handleCalendarOverlayClick} />

                        <Root
                            view={view}
                            size={size}
                            className={cls(classes.root, className, {
                                [classes.stretched]: isDropdownStretched,
                            })}
                            disabled={disabled}
                            readOnly={!disabled && readOnly}
                        >
                            {dateShortcuts?.length ? (
                                <DateShortcutList
                                    items={dateShortcuts}
                                    setShortcutDate={handleCalendarPick}
                                    dateShortcutsWidth={dateShortcutsWidth}
                                    calendarContainerHeight={calendarContainerHeightValue}
                                    dateShortcutsPlacement={dateShortcutsPlacement}
                                />
                            ) : null}

                            <CalendarGrid
                                value={calendarGridValue}
                                isDouble={isDouble}
                                calendarContainerWidth={calendarContainerWidthValue}
                                calendarContainerHeight={calendarContainerHeightValue}
                                type={type}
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
                                min={calendarMin}
                                max={calendarMax}
                                renderFromDate={renderFromDate}
                                includeEdgeDates={includeEdgeDates}
                                lang={lang}
                                periodSelectorAlign={periodSelectorAlign}
                                handleCalendarPick={handleCalendarPick}
                                onChangeVisibleDate={onChangeVisibleDate}
                            />

                            <StyledSeparator />

                            <TimeGrid
                                value={timeVisibleValue}
                                format={timeFormat}
                                hasTimeFormat={hasTimeFormat}
                                columns={timeColumnsCount}
                                calendarContainerWidth={calendarContainerWidthValue}
                                calendarContainerHeight={calendarContainerHeightValue}
                                dropdownHeight={calendarContainerHeightValue}
                                onChange={handleTimePick}
                                {...(isDateEqualEdge(min) && { min })}
                                {...(isDateEqualEdge(max) && { max })}
                            />
                        </Root>
                    </Popover>
                    {leftHelper && (
                        <LeftHelper className={cls(errorClass, successClass, editedClass)}>{leftHelper}</LeftHelper>
                    )}
                </Root>
            );
        },
    );

export const dateTimePickerConfig = {
    name: 'DateTimePicker',
    tag: 'div',
    layout: dateTimePickerRoot,
    base,
    variations: {
        view: {
            css: viewCSS,
        },
        size: {
            css: sizeCSS,
        },
        hintView: {
            css: hintViewCSS,
        },
        hintSize: {
            css: hintSizeCSS,
        },
        eventTooltipSize: {
            css: eventTooltipSizeCSS,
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
        hintView: 'default',
        hintSize: 'm',
    },
};
