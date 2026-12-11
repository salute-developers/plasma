import type { PropsType } from '../../../../engines';

import defaultLabelOuterSizeStyles from './config/DefaultLabelOuterSize.module.css';
import defaultLabelOuterValidationStateStyles from './config/DefaultLabelOuterView.module.css';
import defaultLabelInnerSizeStyles from './config/DefaultLabelInnerSize.module.css';
import defaultLabelInnerValidationStateStyles from './config/DefaultLabelInnerView.module.css';
import defaultLabelNoneSizeStyles from './config/DefaultLabelNoneSize.module.css';
import defaultLabelNoneValidationStateStyles from './config/DefaultLabelNoneView.module.css';
import clearLabelOuterSizeStyles from './config/ClearLabelOuterSize.module.css';
import clearLabelOuterValidationStateStyles from './config/ClearLabelOuterView.module.css';
import clearLabelInnerSizeStyles from './config/ClearLabelInnerSize.module.css';
import clearLabelInnerValidationStateStyles from './config/ClearLabelInnerView.module.css';
import clearLabelNoneSizeStyles from './config/ClearLabelNoneSize.module.css';
import clearLabelNoneValidationStateStyles from './config/ClearLabelNoneView.module.css';

export const textFieldConfigurations = {
    DefaultLabelOuter: {
        styles: { size: defaultLabelOuterSizeStyles, validationState: defaultLabelOuterValidationStateStyles },
        runtimeProps: { labelPlacement: 'outer' },
        sizes: ['xl', 'l', 'm', 's', 'xs'],
        hintPlacements: ['outer'],
    },
    DefaultLabelInner: {
        styles: { size: defaultLabelInnerSizeStyles, validationState: defaultLabelInnerValidationStateStyles },
        runtimeProps: { labelPlacement: 'inner' },
        sizes: ['xl', 'l', 'm', 's'],
        hintPlacements: ['inner', 'outer'],
    },
    DefaultLabelNone: {
        styles: { size: defaultLabelNoneSizeStyles, validationState: defaultLabelNoneValidationStateStyles },
        runtimeProps: { labelPlacement: 'none' },
        sizes: ['xl', 'l', 'm', 's', 'xs'],
        hintPlacements: ['inner'],
    },
    ClearLabelOuter: {
        styles: { size: clearLabelOuterSizeStyles, validationState: clearLabelOuterValidationStateStyles },
        runtimeProps: { labelPlacement: 'outer' },
        sizes: ['xl', 'l', 'm', 's', 'xs'],
        hintPlacements: ['outer'],
    },
    ClearLabelInner: {
        styles: { size: clearLabelInnerSizeStyles, validationState: clearLabelInnerValidationStateStyles },
        runtimeProps: { labelPlacement: 'inner' },
        sizes: ['xl', 'l', 'm', 's'],
        hintPlacements: ['inner', 'outer'],
    },
    ClearLabelNone: {
        styles: { size: clearLabelNoneSizeStyles, validationState: clearLabelNoneValidationStateStyles },
        runtimeProps: { labelPlacement: 'none' },
        sizes: ['xl', 'l', 'm', 's', 'xs'],
        hintPlacements: ['inner'],
    },
} as const;

export const textFieldConfig = {
    defaults: {
        appearance: 'DefaultLabelOuter',
        size: 'l',
        validationState: 'default',
    },
    variations: {
        appearance: {
            DefaultLabelOuter: true,
            DefaultLabelInner: true,
            DefaultLabelNone: true,
            ClearLabelOuter: true,
            ClearLabelInner: true,
            ClearLabelNone: true,
        },
        size: { xl: true, l: true, m: true, s: true, xs: true },
        validationState: { default: true, success: true, warning: true, error: true },
    },
    runtime: {
        keys: {
            labelPlacement: {
                values: ['outer', 'inner', 'none'],
                default: 'outer',
            },
        },
        rules: [],
    },
    configurations: textFieldConfigurations,
} as const;

export type TextFieldVariationProps = PropsType<typeof textFieldConfig.variations>;
export type TextFieldAppearance = NonNullable<TextFieldVariationProps['appearance']>;
export type TextFieldSize = NonNullable<TextFieldVariationProps['size']>;
export type TextFieldValidationState = NonNullable<TextFieldVariationProps['validationState']>;
