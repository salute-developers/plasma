import React, { forwardRef, useRef } from 'react';
import cls from 'classnames';

import { useForkRef } from '../../../hooks/useForkRef';
import { Input } from '../Input';
import type { InputProps, InputRenderProps } from '../Input';

import type { MaskProps } from './Mask.types';
import { classes, privateClasses } from './Mask.tokens';
import styles from './Mask.module.css';
import { useMask } from './hooks/useMask';
import { MaskControl } from './ui/MaskControl';

export const Mask = forwardRef<HTMLInputElement, MaskProps>((props, ref) => {
    const { rootProps } = props;
    const inputRef = useRef<HTMLInputElement>(null);
    const mergedRef = useForkRef(inputRef, ref);
    const masked = useMask(props, inputRef);
    const renderInput = (inputProps: InputRenderProps) => (
        <MaskControl
            active={masked.active}
            composing={masked.composing}
            contentSized={props.textAfter != null}
            inputProps={inputProps}
            segments={masked.segments}
            selection={masked.selection}
            scrollLeft={masked.scrollLeft}
        />
    );

    const {
        _runtimeProps: runtimeProps,
        hasRequiredIndicator,
        requiredPlacement,
        optionalText,
        ...inputProps
    } = masked.inputProps;
    let indicator: InputProps['indicator'];
    if (optionalText) {
        indicator = { value: 'optional', optionalText };
    }
    if (hasRequiredIndicator) {
        indicator = { value: 'required', placement: requiredPlacement };
    }

    return (
        <Input
            {...inputProps}
            ref={mergedRef}
            label={
                runtimeProps?.labelPlacement === undefined
                    ? inputProps.label
                    : { ...inputProps.label, placement: runtimeProps.labelPlacement }
            }
            rootProps={{
                ...rootProps,
                className: cls(styles.root, classes.root, masked.active && privateClasses.active, rootProps?.className),
            }}
            indicator={indicator}
            chips={undefined}
            hidePlaceholderOnChips={undefined}
            renderInput={renderInput}
        />
    );
});
