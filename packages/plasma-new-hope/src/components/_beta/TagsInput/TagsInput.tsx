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
            maxHeight,
            disabled,
            readOnly,
            rootProps,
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

        return (
            <Input
                {...rest}
                ref={ref}
                disabled={disabled}
                readOnly={readOnly}
                chips={chips}
                label={
                    runtimeProps?.labelPlacement === undefined
                        ? label
                        : { ...label, placement: runtimeProps.labelPlacement }
                }
                indicator={indicator}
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
