import React from 'react';
import cls from 'classnames';
import { InfoCircleOutline as InfoCircleOutline16 } from '@salutejs/sdds-icons/16/InfoCircleOutline';
import { InfoCircleOutline as InfoCircleOutline24 } from '@salutejs/sdds-icons/24/InfoCircleOutline';

import { Tooltip } from '../../Tooltip';
import type { InputProps } from '../Input.types';
import { classes } from '../Input.tokens';
import styles from '../Input.module.css';

type HintProps = Pick<InputProps, 'disabled'> & {
    labelPlacement?: NonNullable<NonNullable<InputProps['label']>['placement']>;
    hint?: InputProps['hint'] & {
        /** @internal CSS-конфиг всплывающего окна, включая рендер в портале. */
        _configClassName?: string;
    };
};

export const Hint = ({ hint, disabled, labelPlacement }: HintProps) => {
    if (!hint?.value) {
        return null;
    }

    const { _configClassName } = hint;
    const Icon = labelPlacement === 'outer' ? InfoCircleOutline16 : InfoCircleOutline24;

    return (
        <Tooltip
            className={cls(styles.hint, classes.inputHint, _configClassName)}
            trigger={hint.trigger ?? 'hover'}
            placement={hint.placement ?? 'top'}
            hasTail={hint.hasArrow}
            offset={hint.offset ?? [0, 8]}
            flip
            shift
            style={{ width: hint.width }}
            iconSlot={hint.contentBefore}
            target={
                <button
                    className={cls(styles.hintTarget, classes.inputHintTarget)}
                    data-input-part="hint-target"
                    type="button"
                    aria-label={hint.value}
                    disabled={disabled}
                >
                    {hint.targetIcon ?? (
                        <Icon className={cls(styles.hintIcon, classes.inputHintIcon)} aria-hidden="true" />
                    )}
                </button>
            }
        >
            {hint.value}
        </Tooltip>
    );
};
