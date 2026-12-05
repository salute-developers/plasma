import React, { forwardRef } from 'react';
import cls from 'classnames';

import { withBetaConfig } from '../../../../engines';
import { TextField as CoreTextField } from '../../../../components/_beta/TextField';
import type { TextFieldProps as CoreTextFieldProps } from '../../../../components/_beta/TextField';

import hintStyles from './config/Hint.module.css';
import hintSizeStyles from './config/HintSize.module.css';
import { textFieldConfig, textFieldConfigurations } from './TextField.config';
import type { TextFieldVariationProps } from './TextField.config';

type TextFieldLabel = Omit<NonNullable<CoreTextFieldProps['label']>, 'placement'>;
type TextFieldHint = Omit<NonNullable<CoreTextFieldProps['hint']>, 'size'>;
type TextFieldConfiguration = typeof textFieldConfigurations[keyof typeof textFieldConfigurations];
type TextFieldDefaultAppearance = typeof textFieldConfig.defaults.appearance;

type TextFieldConfigurationProps<Appearance extends keyof typeof textFieldConfigurations> = {
    label?: TextFieldLabel;
    hint?: Omit<TextFieldHint, 'targetPlacement'> & {
        targetPlacement?: typeof textFieldConfigurations[Appearance]['hintPlacements'][number];
    };
    size?: typeof textFieldConfigurations[Appearance]['sizes'][number];
} & (Appearance extends TextFieldDefaultAppearance ? { appearance?: Appearance } : { appearance: Appearance });

type TextFieldStructureProps = {
    [Appearance in keyof typeof textFieldConfigurations]: TextFieldConfigurationProps<Appearance>;
}[keyof typeof textFieldConfigurations];

type RuntimeTextFieldProps = CoreTextFieldProps &
    Required<TextFieldVariationProps> & {
        _betaConfig: TextFieldConfiguration;
    };

const RuntimeTextFieldAdapter = forwardRef<HTMLInputElement, RuntimeTextFieldProps>(
    ({ _betaConfig, appearance, size, validationState, rootProps, label, hint, ...rest }, ref) => {
        const sizeStyles = _betaConfig.styles.size;
        const validationStateStyles = _betaConfig.styles.validationState;
        const hasNoneLabel = appearance.endsWith('LabelNone');
        const hasOuterLabel = Boolean(label?.value) && !appearance.endsWith('LabelInner') && !hasNoneLabel;
        const hintSize = hasOuterLabel || size === 'xs' ? 's' : 'm';
        const hintTargetPlacement = hint?.targetPlacement ?? (hasNoneLabel ? 'inner' : undefined);

        return (
            <CoreTextField
                {...rest}
                ref={ref}
                label={label}
                hint={
                    hint && {
                        ...hint,
                        targetPlacement: hintTargetPlacement,
                        size: hintSize,
                        ...{ _configClassName: hintStyles.hint },
                    }
                }
                rootProps={{
                    ...rootProps,
                    className: cls(
                        sizeStyles[size],
                        validationStateStyles[validationState],
                        hintSizeStyles[hintSize],
                        rootProps?.className,
                    ),
                }}
            />
        );
    },
);

export type TextFieldProps = Omit<CoreTextFieldProps, 'label' | 'hint' | '_runtimeProps'> &
    Omit<TextFieldVariationProps, 'appearance'> &
    TextFieldStructureProps;

export const TextField = withBetaConfig(RuntimeTextFieldAdapter, textFieldConfig) as React.ForwardRefExoticComponent<
    React.PropsWithoutRef<TextFieldProps> & React.RefAttributes<HTMLInputElement>
>;
