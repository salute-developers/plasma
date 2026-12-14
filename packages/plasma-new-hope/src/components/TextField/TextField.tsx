import React, { forwardRef, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type {
    FormEventHandler,
    ChangeEventHandler,
    KeyboardEvent,
    ChangeEvent,
    MouseEventHandler,
    ClipboardEventHandler,
    UIEventHandler,
} from 'react';
import { css } from 'styled-components';
import { cx, safeUseId } from 'src/utils';
import type { RootProps } from 'src/engines';
import { useOutsideClick, useForkRef } from 'src/hooks';

import type { ChipValues, TextFieldPrimitiveValue, TextFieldProps, TextFieldRootProps } from './TextField.types';
import { base as sizeCSS } from './variations/_size/base';
import { base as viewCSS } from './variations/_view/base';
import { base as disabledCSS } from './variations/_disabled/base';
import { base as readOnlyCSS } from './variations/_read-only/base';
import { base as labelPlacementCSS } from './variations/_label-placement/base';
import { base as hintViewCSS } from './variations/_hint-view/base';
import { base as hintSizeCSS } from './variations/_hint-size/base';
import { base as chipViewCSS } from './variations/_chip-view/base';
import {
    Input,
    InputContainer,
    StyledHelpers,
    StyledLeftHelper,
    StyledRightHelper,
    Label,
    InputWrapper,
    InputLabelWrapper,
    StyledContentLeft,
    StyledContentRight,
    StyledChips,
    StyledTextBefore,
    StyledTextAfter,
    StyledIndicator,
    StyledOptionalText,
    InputPlaceholder,
    OuterLabelWrapper,
    TitleCaption,
    StyledHintWrapper,
    StyledIndicatorWrapper,
    StyledContentRightWrapper,
    InputPlaceholderValue,
} from './TextField.styles';
import { classes } from './TextField.tokens';
import { TextFieldChip, TextFieldChipNew } from './ui';
import { useKeyNavigation } from './hooks';
import { HintComponent } from './ui/Hint/Hint';
import { getInputWidth } from './getInputWidth';

export const base = css`
    /* NOTE: Webkit не применяет opacity к inline тегам */
    display: block;
`;

const HINT_DEFAULT_OFFSET: [number, number] = [0, 0];

export const textFieldRoot = (Root: RootProps<HTMLDivElement, TextFieldRootProps>) =>
    forwardRef<HTMLInputElement, TextFieldProps>(
        (
            {
                id,
                className,
                style,

                // layout
                contentLeft,
                contentRight,
                label,
                labelPlacement,
                _runtimeProps: runtimeProps,
                keepPlaceholder,
                textBefore,
                textAfter,
                placeholder,
                leftHelper,
                rightHelper,
                enumerationType = 'plain',
                requiredPlacement = 'right',
                hasRequiredIndicator = false,
                titleCaption,
                chipView = 'default',
                chipValidator,

                // hint
                hintTrigger = 'hover',
                hintText,
                hintView = 'default',
                hintSize = 'm',
                hintTargetIcon,
                hintTargetPlacement = 'outer',
                hintPlacement = 'auto',
                hintHasArrow,
                hintOffset = HINT_DEFAULT_OFFSET,
                hintWidth,
                hintContentLeft,
                hintPortal,

                // variations
                appearance,
                view,
                size,
                readOnly = false,
                disabled = false,
                required = false,
                clear = false,
                optional,
                optionalText = 'optional',
                hasDivider,

                // controlled
                value: outerValue,
                chips: values,
                chipType = 'default',

                // @ts-ignore
                _chips,
                // @ts-ignore
                _chipClickArea,
                // @ts-ignore
                _onChipCloseClick,

                // events
                onChange,
                onChangeChips,
                onSearch,
                onKeyDown,
                onFocus,
                onBlur,
                onPaste,
                onScroll,

                // Пропсы для внутреннего использования, не отдается наружу.
                // @ts-ignore
                _onEnterDisabled,
                // @ts-ignore
                _onFieldClick,
                // @ts-ignore
                _forceChipManipulationWithReadonly,
                /** Внутреннее свойство _interaction_disabled нужно для компонента Select,
                 * в режиме textfield-like, чтобы запретить взаимодействие с компонентом. */
                // @ts-ignore
                _interaction_disabled = false,

                ...rest
            },
            ref,
        ) => {
            const contentRef = useRef<HTMLDivElement>(null);
            const inputContainerRef = useRef<HTMLDivElement>(null);
            const inputRef = useRef<HTMLInputElement>(null);
            const inputForkRef = useForkRef(inputRef, ref);
            const chipsRefs = useRef<Array<HTMLButtonElement>>([]);
            const hintRef = useRef<HTMLDivElement>(null);

            const controlledRefs = { contentRef, inputRef, chipsRefs };

            const [hasValue, setHasValue] = useState(
                Boolean(outerValue) || Boolean(inputRef?.current?.value) || Boolean(rest?.defaultValue),
            );
            const [hasFocus, setHasFocus] = useState(false);

            const [chips, setChips] = useState<Array<ChipValues>>([]);
            const [isHintVisible, setIsHintVisible] = useState(false);

            const uniqId = safeUseId();
            const innerId = id || uniqId;
            const labelId = safeUseId();
            const helperTextId = safeUseId();

            const isChipEnumeration = enumerationType === 'chip';
            const isChipsVisible = isChipEnumeration && Boolean(chips?.length || _chips?.length);
            const withHasChips = isChipsVisible ? classes.hasChips : undefined;

            // INFO: Поведение подписи. Если передан канал _runtimeProps.labelPlacement, поведение задаёт только он
            // INFO: и не зависит от size; проп labelPlacement тогда выбирает только CSS вариации.
            // INFO: Без канала поведение прежнее: на size = xs внутренняя подпись не рисуется.
            const hasRuntimeLabelPlacement = runtimeProps?.labelPlacement !== undefined;
            const labelPlacementBehavior = hasRuntimeLabelPlacement ? runtimeProps?.labelPlacement : labelPlacement;
            const isInnerLabelAllowedBySize = hasRuntimeLabelPlacement || size !== 'xs';

            const hasLabelValue = Boolean(label);
            const hasInnerLabel =
                isInnerLabelAllowedBySize && labelPlacementBehavior === 'inner' && !isChipsVisible && hasLabelValue;
            const hasOuterLabel = labelPlacementBehavior === 'outer' && hasLabelValue;
            const innerKeepPlaceholder = keepPlaceholder && labelPlacementBehavior === 'inner';
            const hasPlaceholder = Boolean(placeholder) && (innerKeepPlaceholder || !hasInnerLabel);
            let hasTextAfter = Boolean(textAfter);
            let hasTextBefore = textBefore && !isChipEnumeration;
            if (labelPlacementBehavior === 'inner') {
                if (!hasValue && !hasPlaceholder && !hasFocus) {
                    hasTextAfter = false;
                    hasTextBefore = false;
                }
            }

            const hasPlaceholderPadding = hasInnerLabel && keepPlaceholder && isInnerLabelAllowedBySize;

            const innerLabelValue = hasInnerLabel || hasOuterLabel ? label : undefined;
            // INFO: Классы раскладки подписи — от значения поведения.
            const innerLabelPlacementValue =
                labelPlacementBehavior === 'inner' && !hasInnerLabel ? undefined : labelPlacementBehavior;
            // INFO: Корень получает значение вариации: от него зависят CSS вариации и пересечений.
            // INFO: Без канала — прежнее значение, совпадающее с классом раскладки.
            const rootLabelPlacementValue = hasRuntimeLabelPlacement ? labelPlacement : innerLabelPlacementValue;

            const innerPlaceholderValue = hasPlaceholder ? placeholder : undefined;
            const placeholderShown = Boolean(innerPlaceholderValue) && !hasValue;

            const clearClass = clear || appearance === 'clear' ? classes.clear : undefined;
            const hasDividerClass = hasDivider ? classes.hasDivider : undefined;
            const hasInnerHintClass = hintText && hintTargetPlacement === 'outer' ? classes.hasHint : undefined;
            const hasHintClass = hintText ? classes.hasHint : undefined;
            const requiredPlacementClass = requiredPlacement === 'right' ? classes.requiredAlignRight : undefined;
            const labelPlacementClass = innerLabelPlacementValue
                ? classes[`${innerLabelPlacementValue}LabelPlacement` as keyof typeof classes]
                : undefined;
            const hasValueClass = hasValue ? classes.hasValue : undefined;
            const keepPlaceholderClass = hasPlaceholder && placeholderShown && classes.keepPlaceholder;

            const wrapperWithoutLeftContent =
                !contentLeft && isChipsVisible && chipType === 'default' ? classes.hasEmptyContentLeft : undefined;
            const wrapperWithoutRightContent =
                !contentRight && isChipsVisible && chipType === 'default' ? classes.hasEmptyContentRight : undefined;

            const contentRightCompensationMargin =
                !hasOuterLabel && hintText && hintTargetPlacement === 'inner'
                    ? classes.contentRightCompensationMargin
                    : undefined;

            useOutsideClick(() => {
                setIsHintVisible(false);
            }, [hintRef]);

            const hintInnerRef = useRef<HTMLDivElement>(null);
            const hintForkRef = useForkRef(hintRef, hintInnerRef);

            const handleInput: FormEventHandler<HTMLInputElement> = (event) => {
                const { value } = event.target as HTMLInputElement;

                setHasValue(Boolean(value));
            };

            const handleFocus = (event: React.FocusEvent<HTMLInputElement>) => {
                setHasFocus(true);
                onFocus?.(event);
            };

            const handleBlur = (event: React.FocusEvent<HTMLInputElement>) => {
                setHasFocus(false);
                event.currentTarget.scrollLeft = 0;

                onBlur?.(event);
            };

            const handleHintShow = () => setIsHintVisible(true);
            const handleHintHide = () => setIsHintVisible(false);
            const handleHintClick: MouseEventHandler = (event) => {
                if (!hintText || hintTrigger !== 'click') {
                    return;
                }

                event.stopPropagation();
                const targetIsPopover = event.target === hintInnerRef.current;
                const rootHasTarget = hintInnerRef.current?.contains(event.target as Element);

                if (!targetIsPopover && !rootHasTarget) {
                    setIsHintVisible(true);
                }
            };

            const handleChange: ChangeEventHandler<HTMLInputElement> = (event) => {
                if (disabled || readOnly || _interaction_disabled) {
                    return;
                }

                const { maxLength, value } = event.target;

                if (maxLength !== -1 && value.length > maxLength) {
                    return;
                }

                if (onChange) {
                    onChange(event);
                }

                if (hasTextAfter) {
                    const textWidth = getInputWidth(event.currentTarget, inputContainerRef.current);
                    event.currentTarget.style.width = `${textWidth}px`;
                }
            };

            const handlePaste: ClipboardEventHandler<HTMLInputElement> = (event) => {
                if (disabled || readOnly || _interaction_disabled) {
                    return;
                }

                if (onPaste) {
                    onPaste(event);
                }

                if (hasTextAfter) {
                    setTimeout(() => {
                        if (!inputRef.current) {
                            return;
                        }

                        const textWidth = getInputWidth(inputRef.current, inputContainerRef.current);
                        inputRef.current.style.width = `${textWidth}px`;
                    });
                }
            };

            const handleScroll: UIEventHandler<HTMLInputElement> = (e) => {
                if (!hasFocus && e?.currentTarget) {
                    e.currentTarget.scrollLeft = 0;
                }

                if (onScroll) {
                    onScroll(e);
                }
            };

            const updateChips = (newChips: Array<ChipValues>, newValues: Array<TextFieldPrimitiveValue>) => {
                setChips(newChips);
                onChangeChips?.(newValues);
            };

            const { handleInputKeydown, handleChipKeyDown, onChipClear, handleContentKeyDown } = useKeyNavigation({
                controlledRefs,
                disabled,
                readOnly,
                chips,
                newCustomChips: _chips,
                enumerationType,
                updateChips,
                onSearch,
                onChange,
                onEnterDisabled: _onEnterDisabled,
                onChipCloseClick: _onChipCloseClick,
                _interaction_disabled,
            });

            const onChipClick = (event: React.MouseEvent<HTMLButtonElement>) => event.stopPropagation();

            const handleInputFocus = (event: React.MouseEvent<HTMLDivElement>) => {
                const targetLabel = (event.target as Element).closest('label');
                if (targetLabel && event.currentTarget.contains(targetLabel)) {
                    return;
                }

                _onFieldClick?.(event);

                if (readOnly || disabled || !inputRef?.current || _interaction_disabled) {
                    return;
                }

                inputRef.current.focus();
            };

            const getRef = (element: HTMLButtonElement | null, index: number) => {
                if (element && chipsRefs?.current) {
                    chipsRefs.current[index] = element;
                }
            };

            const handleOnKeyDown = (event: ChangeEvent<HTMLInputElement> & KeyboardEvent<HTMLInputElement>) => {
                handleInputKeydown(event);

                if (onKeyDown) {
                    onKeyDown(event);
                }
            };

            useEffect(() => {
                if (hasTextAfter && inputRef.current) {
                    const textWidth = getInputWidth(inputRef.current, inputContainerRef.current);
                    inputRef.current.style.width = `${textWidth}px`;
                } else {
                    inputRef.current?.style.removeProperty('width');
                }
            }, [hasTextAfter, outerValue]);

            useEffect(() => {
                if (!isChipEnumeration && !values?.length) {
                    return;
                }

                const newChips =
                    values?.map((value, index) => ({
                        id: `${index}_${value}`,
                        text: value,
                    })) || [];

                setChips(newChips);
            }, [isChipEnumeration, values]);

            useEffect(() => {
                setHasValue(Boolean(rest?.defaultValue));
            }, [rest.defaultValue]);

            useEffect(() => {
                setHasValue(Boolean(outerValue) || Boolean(inputRef?.current?.value));
            }, [outerValue, inputRef?.current?.value]);

            useLayoutEffect(() => {
                if (!hasFocus && inputRef.current) {
                    inputRef.current.scrollLeft = 0;
                }
            }, [hasFocus]);

            const innerOptional = Boolean(required ? false : optional);
            const hasPlaceholderOptional = innerOptional && !innerLabelValue && !hasOuterLabel;
            const optionalTextNode = innerOptional ? (
                <StyledOptionalText>
                    {Boolean(hasPlaceholderOptional ? innerPlaceholderValue : innerLabelValue) && '\xa0'}
                    {optionalText}
                </StyledOptionalText>
            ) : null;

            const classTextEllipsis =
                // eslint-disable-next-line @typescript-eslint/ban-ts-comment
                // @ts-ignore
                // eslint-disable-next-line no-underscore-dangle
                !(rest as any)._textEllipsisDisable && !textAfter && !hasFocus ? classes.inputTextEllipsis : undefined;

            return (
                <Root
                    view={view}
                    size={size}
                    disabled={disabled}
                    readOnly={!disabled && readOnly}
                    labelPlacement={rootLabelPlacementValue}
                    data-root
                    className={cx(
                        labelPlacementClass,
                        clearClass,
                        hasDividerClass,
                        hasInnerHintClass,
                        isHintVisible && classes.hintOpened,
                        classes.textFieldGroupItem,
                        className,
                    )}
                    style={style}
                    {...(hintText && { hintView, hintSize })}
                >
                    {(hasOuterLabel || titleCaption) && (
                        <OuterLabelWrapper isInnerLabel={labelPlacementBehavior === 'inner'}>
                            {hasOuterLabel && (
                                <StyledIndicatorWrapper>
                                    <Label id={labelId} htmlFor={innerId}>
                                        {innerLabelValue}
                                    </Label>

                                    {hintText && (
                                        <StyledHintWrapper>
                                            <HintComponent
                                                ref={hintForkRef}
                                                hintText={hintText}
                                                hintTrigger={hintTrigger}
                                                isHintVisible={isHintVisible}
                                                hintTargetIcon={hintTargetIcon}
                                                hintPlacement={hintPlacement}
                                                hintHasArrow={hintHasArrow}
                                                hintOffset={hintOffset}
                                                hintWidth={hintWidth}
                                                hintPortal={hintPortal}
                                                hintContentLeft={hintContentLeft}
                                                handleHintShow={handleHintShow}
                                                handleHintHide={handleHintHide}
                                                handleHintClick={handleHintClick}
                                            />
                                        </StyledHintWrapper>
                                    )}
                                    {required && hasRequiredIndicator && (
                                        <StyledIndicator
                                            className={cx(
                                                classes.outerLabelPlacement,
                                                requiredPlacementClass,
                                                hasHintClass,
                                            )}
                                        />
                                    )}
                                    {optionalTextNode}
                                </StyledIndicatorWrapper>
                            )}
                            {titleCaption && <TitleCaption data-root>{titleCaption}</TitleCaption>}
                        </OuterLabelWrapper>
                    )}

                    <InputWrapper
                        onClick={handleInputFocus}
                        // Ref для внутреннего использования. Не отдается наружу.
                        ref={(rest as any).inputWrapperRef}
                        className={cx(
                            withHasChips,
                            wrapperWithoutLeftContent,
                            wrapperWithoutRightContent,
                            classes.inputWrapper,
                        )}
                    >
                        {!hasOuterLabel && (
                            <>
                                {required && hasRequiredIndicator && (
                                    <StyledIndicator
                                        className={cx(classes.innerLabelPlacement, requiredPlacementClass)}
                                    />
                                )}
                                {hintText && hintTargetPlacement === 'outer' && (
                                    <StyledHintWrapper className={classes.innerLabelPlacement}>
                                        <HintComponent
                                            ref={hintForkRef}
                                            hintText={hintText}
                                            hintTrigger={hintTrigger}
                                            isHintVisible={isHintVisible}
                                            hintTargetIcon={hintTargetIcon}
                                            hintPlacement={hintPlacement}
                                            hintHasArrow={hintHasArrow}
                                            hintOffset={hintOffset}
                                            hintWidth={hintWidth}
                                            hintPortal={hintPortal}
                                            hintContentLeft={hintContentLeft}
                                            size={size}
                                            handleHintShow={handleHintShow}
                                            handleHintHide={handleHintHide}
                                            handleHintClick={handleHintClick}
                                            isInnerLabel
                                        />
                                    </StyledHintWrapper>
                                )}
                            </>
                        )}
                        {contentLeft && <StyledContentLeft data-root>{contentLeft}</StyledContentLeft>}
                        <InputLabelWrapper
                            tabIndex={-1}
                            ref={contentRef}
                            onKeyDown={handleContentKeyDown}
                            className={cx(withHasChips, classes.inputScrollableWrapper)}
                        >
                            {Boolean(textBefore && isChipEnumeration) && (
                                <StyledTextBefore>{textBefore}</StyledTextBefore>
                            )}

                            {Boolean(_chips?.length) && (
                                <TextFieldChipNew
                                    chips={_chips}
                                    getRef={getRef}
                                    handleChipKeyDown={handleChipKeyDown}
                                    onChipClear={onChipClear}
                                    onChipCloseClick={_onChipCloseClick}
                                    chipClickArea={_chipClickArea}
                                    view={chipView || view}
                                    readOnly={readOnly}
                                    chipType={chipType}
                                    // TODO: #1547
                                    // @ts-ignore
                                    _forceChipManipulationWithReadonly={_forceChipManipulationWithReadonly}
                                />
                            )}

                            {isChipEnumeration && Boolean(chips?.length) && (
                                <StyledChips className={classes.chipsWrapper}>
                                    {chips?.map(({ id: chipId, text }, index) => {
                                        const validationView = chipValidator?.(String(text));
                                        const resView = validationView?.view || chipView;

                                        return (
                                            <TextFieldChip
                                                id={chipId}
                                                ref={(element) => getRef(element, index)}
                                                key={`${chipId}_${index}`}
                                                disabled={disabled}
                                                readOnly={readOnly}
                                                value={text}
                                                text={text}
                                                onKeyDown={(event) => handleChipKeyDown(event, chipId, index)}
                                                onClear={() => onChipClear(chipId, index)}
                                                onClick={onChipClick}
                                                chipType={chipType}
                                                view={resView}
                                                rootWrapper={Root}
                                                // TODO: #1547
                                                // @ts-ignore
                                                _forceChipManipulationWithReadonly={_forceChipManipulationWithReadonly}
                                            />
                                        );
                                    })}
                                </StyledChips>
                            )}
                            <InputContainer ref={inputContainerRef} hasDynamicWidth={hasTextAfter}>
                                {hasTextBefore && <StyledTextBefore>{textBefore}</StyledTextBefore>}
                                <Input
                                    ref={inputForkRef}
                                    id={innerId}
                                    value={outerValue}
                                    required={enumerationType === 'chip' ? chips.length === 0 && required : required}
                                    aria-labelledby={labelId}
                                    aria-describedby={helperTextId}
                                    placeholder={innerPlaceholderValue}
                                    hasFocus={hasFocus}
                                    className={cx(
                                        hasValueClass,
                                        keepPlaceholderClass,
                                        classTextEllipsis,
                                        readOnly && classes.readOnlyInput,
                                    )}
                                    disabled={disabled}
                                    readOnly={!disabled && (readOnly || _interaction_disabled)}
                                    onInput={handleInput}
                                    onChange={handleChange}
                                    onKeyDown={handleOnKeyDown}
                                    onFocus={handleFocus}
                                    onBlur={handleBlur}
                                    onPaste={handlePaste}
                                    onScroll={handleScroll}
                                    {...rest}
                                />
                                {hasInnerLabel && (
                                    <Label data-root id={labelId} htmlFor={innerId}>
                                        <InputPlaceholderValue className={cx(classTextEllipsis)}>
                                            {innerLabelValue}
                                        </InputPlaceholderValue>
                                        {optionalTextNode}
                                    </Label>
                                )}
                                {placeholderShown && !hasValue && (
                                    <InputPlaceholder hasPadding={hasPlaceholderPadding}>
                                        {hasTextBefore && <StyledTextBefore isHidden>{textBefore}</StyledTextBefore>}
                                        {innerPlaceholderValue && (
                                            <InputPlaceholderValue className={cx(classTextEllipsis)}>
                                                {innerPlaceholderValue}
                                            </InputPlaceholderValue>
                                        )}
                                        {hasPlaceholderOptional && optionalTextNode}
                                    </InputPlaceholder>
                                )}
                                {hasTextAfter && <StyledTextAfter>{textAfter}</StyledTextAfter>}
                            </InputContainer>
                        </InputLabelWrapper>
                        <StyledContentRightWrapper className={cx(contentRightCompensationMargin)}>
                            {contentRight && <StyledContentRight data-root>{contentRight}</StyledContentRight>}

                            {!hasOuterLabel && hintText && hintTargetPlacement === 'inner' && (
                                <HintComponent
                                    ref={hintForkRef}
                                    hintText={hintText}
                                    hintTrigger={hintTrigger}
                                    isHintVisible={isHintVisible}
                                    hintTargetIcon={hintTargetIcon}
                                    hintPlacement={hintPlacement}
                                    hintHasArrow={hintHasArrow}
                                    hintOffset={hintOffset}
                                    hintWidth={hintWidth}
                                    hintPortal={hintPortal}
                                    hintContentLeft={hintContentLeft}
                                    size={size}
                                    handleHintShow={handleHintShow}
                                    handleHintHide={handleHintHide}
                                    handleHintClick={handleHintClick}
                                    isInnerLabel
                                />
                            )}
                        </StyledContentRightWrapper>
                    </InputWrapper>
                    {(leftHelper || rightHelper) && (
                        <StyledHelpers id={helperTextId} className={hasFocus ? classes.hasFocus : undefined}>
                            {leftHelper && <StyledLeftHelper data-root>{leftHelper}</StyledLeftHelper>}
                            {rightHelper && <StyledRightHelper data-root>{rightHelper}</StyledRightHelper>}
                        </StyledHelpers>
                    )}
                </Root>
            );
        },
    );

export const textFieldConfig = {
    name: 'TextField',
    tag: 'div',
    layout: textFieldRoot,
    // INFO: Вариация, которую раскладка не передаёт корню: пересечения сопоставляют её по пропу компонента.
    options: { intersectionsByComponentProps: ['chipView'] },
    base,
    variations: {
        view: {
            css: viewCSS,
        },
        size: {
            css: sizeCSS,
        },
        disabled: {
            css: disabledCSS,
            attrs: true,
        },
        readOnly: {
            css: readOnlyCSS,
            attrs: true,
        },
        labelPlacement: {
            css: labelPlacementCSS,
        },
        hintView: {
            css: hintViewCSS,
        },
        hintSize: {
            css: hintSizeCSS,
        },
        chipView: {
            css: chipViewCSS,
        },
    },
    defaults: {
        size: 'm',
        view: 'default',
    },
};
