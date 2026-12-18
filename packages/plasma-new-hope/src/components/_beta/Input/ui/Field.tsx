import React, { useRef } from 'react';
import type { MouseEvent, ReactNode, RefObject } from 'react';
import cls from 'classnames';

import addScrollbarMixin from '../../mixins/addScrollbar.module.css';
import type { InputProps } from '../Input.types';
import { classes } from '../Input.tokens';
import { useChipNavigation } from '../hooks/useChipNavigation';
import { useCollapsedChips } from '../hooks/useCollapsedChips';
import styles from '../Input.module.css';

import { Chips } from './Chips';

type FieldProps = Pick<
    InputProps,
    'contentBefore' | 'contentAfter' | 'chips' | 'disabled' | 'readOnly' | 'singleLine' | 'textBefore' | 'textAfter'
> & {
    inputRef: RefObject<HTMLInputElement>;
    children: ReactNode;
    label: ReactNode;
    indicator: ReactNode;
    hint: ReactNode;
    outerHint: ReactNode;
};

export const Field = ({
    inputRef,
    contentBefore,
    contentAfter,
    chips,
    disabled,
    readOnly,
    singleLine,
    textBefore,
    textAfter,
    children,
    label,
    indicator,
    hint,
    outerHint,
}: FieldProps) => {
    const editorRef = useRef<HTMLDivElement>(null);
    const viewportRef = useRef<HTMLDivElement>(null);
    const {
        visibleCount,
        measurementRef,
        chipMeasureRefs,
        counterRef,
        counterMeasureRefs,
        containerWidthRef,
        inputMinWidthMeasurementRef,
    } = useCollapsedChips({
        chips,
        singleLine,
        textBefore,
        textAfter,
        viewportRef,
    });
    const { chipRefs, handleChipFocus, handleChipBlur, handleRemove, handleKeyDown } = useChipNavigation({
        chips,
        disabled,
        readOnly,
        visibleCount,
        inputRef,
    });

    const handleClick = (event: MouseEvent<HTMLDivElement>) => {
        const input = inputRef.current;

        if (!input || disabled || readOnly || event.defaultPrevented || event.target === input) {
            return;
        }

        const target = event.target as Node;
        const inputContainer = input.parentElement;
        const isFieldBackground =
            target === event.currentTarget || target === editorRef.current || target === viewportRef.current;
        const isInputContent = target === inputContainer || target.parentNode === inputContainer;

        if (isFieldBackground || isInputContent) {
            input.focus();
        }
    };

    return (
        <div className={cls(styles.body, classes.inputBody)} data-input-part="body">
            <div
                className={cls(styles.field, classes.inputField)}
                data-input-part="field"
                role="presentation"
                onClick={handleClick}
                onKeyDown={handleKeyDown}
            >
                {indicator}
                {contentBefore != null && (
                    <div className={cls(styles.contentBefore, classes.inputContentLeft)} data-input-part="content-left">
                        {contentBefore}
                    </div>
                )}
                <div ref={editorRef} className={cls(styles.editor, classes.inputEditor)} data-input-part="editor">
                    <div
                        ref={viewportRef}
                        className={cls(styles.viewport, addScrollbarMixin.scrollbar, classes.inputViewport)}
                        data-input-part="viewport"
                    >
                        {singleLine && (
                            <div
                                ref={inputMinWidthMeasurementRef}
                                className={styles.inputMinWidthMeasurement}
                                aria-hidden="true"
                            />
                        )}
                        {singleLine && chips?.containerMaxWidth !== undefined && chips.containerMaxWidth !== 'none' && (
                            <div
                                ref={containerWidthRef}
                                className={styles.chipsContainerWidthMeasurement}
                                style={{ width: chips.containerMaxWidth }}
                                aria-hidden="true"
                            />
                        )}
                        <Chips
                            chips={chips}
                            disabled={disabled}
                            readOnly={readOnly}
                            singleLine={singleLine}
                            visibleCount={visibleCount}
                            chipRefs={chipRefs}
                            measurementRef={measurementRef}
                            chipMeasureRefs={chipMeasureRefs}
                            counterRef={counterRef}
                            counterMeasureRefs={counterMeasureRefs}
                            onChipFocus={handleChipFocus}
                            onChipBlur={handleChipBlur}
                            onRemove={handleRemove}
                        />
                        {children}
                    </div>
                    {label}
                </div>
                {contentAfter != null && (
                    <div
                        className={cls(styles.contentAfter, classes.inputContentRight)}
                        data-input-part="content-right"
                    >
                        {contentAfter}
                    </div>
                )}
                {hint}
            </div>
            {outerHint}
        </div>
    );
};
