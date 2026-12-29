import React from 'react';
import cls from 'classnames';

import type { InputProps } from '../Input.types';
import { classes } from '../Input.tokens';
import styles from '../Input.module.css';

import { Hint } from './Hint';
import { Indicator } from './Indicator';

type LabelProps = Pick<InputProps, 'label' | 'hint' | 'indicator' | 'disabled'> & {
    htmlFor: string;
};

export const Label = ({ label, hint, indicator, disabled, htmlFor }: LabelProps) => {
    if (!label?.value) {
        return null;
    }

    const isOuter = label.placement !== 'inner';

    return (
        <div className={cls(styles.labelGroup, classes.inputLabelGroup)} data-input-part="label-group">
            <label className={cls(styles.label, classes.inputLabel)} htmlFor={htmlFor}>
                <span className={cls(styles.labelText, classes.inputLabelText)}>{label.value}</span>
            </label>
            {isOuter && <Hint hint={hint} disabled={disabled} />}
            {(isOuter || indicator?.value === 'optional') && <Indicator indicator={indicator} />}
        </div>
    );
};
