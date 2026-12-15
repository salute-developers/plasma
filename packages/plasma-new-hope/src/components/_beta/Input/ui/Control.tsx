import React, { forwardRef, useRef } from 'react';
import type { InputHTMLAttributes } from 'react';
import cls from 'classnames';

import { useForkRef } from '../../../../hooks/useForkRef';
import type { InputProps, InputRenderProps } from '../Input.types';
import { classes } from '../Input.tokens';
import { useInputSizing } from '../hooks/useInputSizing';
import styles from '../Input.module.css';

type ControlProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> &
    Pick<InputProps, 'textBefore' | 'textAfter' | 'renderInput' | 'label'>;

export const Control = forwardRef<HTMLInputElement, ControlProps>(
    ({ textBefore, textAfter, className, onBlur, onScroll, onInput, renderInput, label, ...rest }, ref) => {
        const inputRef = useRef<HTMLInputElement>(null);
        const mergedRef = useForkRef(inputRef, ref);
        const contentSized = textAfter != null;
        const sizerPlaceholder = contentSized && label?.placement === 'inner' ? label.value : rest.placeholder;
        const { sizerRef, scheduleSync } = useInputSizing(inputRef, sizerPlaceholder);
        const inputProps: InputRenderProps = {
            ...rest,
            ref: mergedRef,
            className: cls(styles.input, classes.inputControl, className),
            onInput: (event) => {
                if (onInput) {
                    onInput(event);
                }

                scheduleSync();
            },
            onBlur: (event) => {
                event.currentTarget.scrollLeft = 0;
                if (onBlur) {
                    onBlur(event);
                }
            },
            onScroll: (event) => {
                const input = event.currentTarget;
                if (input !== input.ownerDocument.activeElement && input.scrollLeft !== 0) {
                    input.scrollLeft = 0;
                }

                if (onScroll) {
                    onScroll(event);
                }
            },
        };

        const sizer = <span ref={sizerRef} className={styles.inputSizer} aria-hidden="true" />;
        const control = renderInput ? (
            renderInput(inputProps)
        ) : (
            <input {...inputProps} size={contentSized ? 1 : undefined} />
        );

        let renderedControl = control;
        if (contentSized) {
            renderedControl = (
                <div className={styles.renderedInputContentSized}>
                    {sizer}
                    {control}
                </div>
            );
        } else if (renderInput) {
            renderedControl = (
                <div className={styles.renderedInput} style={{ gridArea: '1 / 2' }}>
                    {control}
                </div>
            );
        }

        return (
            <div
                className={cls(
                    styles.inputContainer,
                    contentSized && styles.inputContainerContentSized,
                    classes.inputContainer,
                )}
                data-input-part="input-container"
                role="presentation"
                onClick={(event) => {
                    const target = event.target as Node;
                    if (
                        !event.defaultPrevented &&
                        !rest.readOnly &&
                        !rest.disabled &&
                        target !== inputRef.current &&
                        (target === event.currentTarget || target.parentNode === event.currentTarget)
                    ) {
                        inputRef.current?.focus();
                    }
                }}
            >
                {textBefore != null && (
                    <span className={cls(styles.affix, styles.affixBefore, classes.inputTextBefore)}>{textBefore}</span>
                )}
                {!contentSized && sizer}
                {renderedControl}
                {textAfter != null && (
                    <span className={cls(styles.affix, styles.affixAfter, classes.inputTextAfter)}>{textAfter}</span>
                )}
            </div>
        );
    },
);
