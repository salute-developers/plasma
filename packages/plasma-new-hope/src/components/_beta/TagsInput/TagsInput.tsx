import React, { forwardRef } from 'react';
import type { CSSProperties } from 'react';
import cls from 'classnames';

import { Input } from '../Input';
import type { InputProps } from '../Input';

import type { TagsInputProps } from './TagsInput.types';
import { classes, tokens } from './TagsInput.tokens';
import styles from './TagsInput.module.css';

export const TagsInput = forwardRef<HTMLInputElement, TagsInputProps>(
    (
        {
            label,
            _runtimeProps: runtimeProps,
            hasRequiredIndicator,
            requiredPlacement,
            optionalText,
            chips,
            singleLine,
            maxHeight,
            disabled,
            readOnly,
            rootProps,
            onFocus,
            ...rest
        },
        ref,
    ) => {
        let indicator: InputProps['indicator'];
        if (optionalText) {
            indicator = { value: 'optional', optionalText };
        }
        if (hasRequiredIndicator) {
            indicator = { value: 'required', placement: requiredPlacement };
        }

        const rootStyle =
            maxHeight === undefined
                ? rootProps?.style
                : ({
                      ...rootProps?.style,
                      [tokens.maxHeight]: typeof maxHeight === 'number' ? `${maxHeight}px` : maxHeight,
                  } as CSSProperties);

        const hasScrollableInnerInput =
            maxHeight !== undefined &&
            !singleLine &&
            (runtimeProps?.labelPlacement ?? label?.placement) === 'inner' &&
            Boolean(chips?.value?.length);

        const handleFocus: InputProps['onFocus'] = (event) => {
            onFocus?.(event);

            const input = event.currentTarget;
            const viewport = input.closest<HTMLElement>('[data-input-part="viewport"]');
            if (!viewport || input.value || input.placeholder !== ' ') {
                return;
            }

            // WebKit can scroll to the input before the newly focused row enters the layout.
            requestAnimationFrame(() => {
                if (input.ownerDocument.activeElement !== input) {
                    return;
                }

                const viewportBottom =
                    viewport.getBoundingClientRect().top + viewport.clientTop + viewport.clientHeight;
                viewport.scrollTop += Math.max(0, input.getBoundingClientRect().bottom - viewportBottom);
            });
        };

        return (
            <Input
                {...rest}
                ref={ref}
                disabled={disabled}
                readOnly={readOnly}
                chips={chips}
                singleLine={singleLine}
                onFocus={hasScrollableInnerInput ? handleFocus : onFocus}
                label={
                    runtimeProps?.labelPlacement === undefined
                        ? label
                        : { ...label, placement: runtimeProps.labelPlacement }
                }
                indicator={indicator}
                textBefore={undefined}
                textAfter={undefined}
                rootProps={{
                    ...rootProps,
                    className: cls(
                        styles.root,
                        maxHeight !== undefined && styles.scrollable,
                        classes.tagsInputRoot,
                        rootProps?.className,
                    ),
                    style: rootStyle,
                }}
            />
        );
    },
);
