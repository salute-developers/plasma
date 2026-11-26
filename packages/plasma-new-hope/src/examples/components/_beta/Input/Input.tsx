import React, { forwardRef } from 'react';
import cls from 'classnames';

import { Input as CoreInput } from '../../../../components/_beta/Input';
import type { InputProps as CoreInputProps } from '../../../../components/_beta/Input';
import baseStyles from '../../../../components/_beta/TagsInput/TagsInput.module.css';
import sizeStyles from '../TagsInput/config/DefaultSize.module.css';
import viewStyles from '../TagsInput/config/DefaultView.module.css';
import hintStyles from '../TagsInput/config/Hint.module.css';
import hintSizeStyles from '../TagsInput/config/HintSize.module.css';

export type InputProps = CoreInputProps & {
    size?: 'xl' | 'l' | 'm' | 's' | 'xs';
    view?: 'default' | 'positive' | 'warning' | 'negative';
};

export const Input = forwardRef<HTMLInputElement, InputProps>(
    ({ size = 'l', view = 'default', rootProps, hint, ...rest }, ref) => (
        <CoreInput
            {...rest}
            ref={ref}
            hint={hint && { ...hint, ...{ _configClassName: hintStyles.hint } }}
            rootProps={{
                ...rootProps,
                className: cls(
                    baseStyles.root,
                    sizeStyles[size],
                    viewStyles[view],
                    viewStyles[size],
                    hintSizeStyles[hint?.size ?? 'm'],
                    rootProps?.className,
                ),
            }}
        />
    ),
);
