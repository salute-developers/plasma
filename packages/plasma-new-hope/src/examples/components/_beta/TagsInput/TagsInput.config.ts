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

export const tagsInputConfigurations = {
    DefaultLabelOuter: {
        defaults: { appearance: 'DefaultLabelOuter', size: 'l', validationState: 'default' },
        styles: { size: defaultLabelOuterSizeStyles, validationState: defaultLabelOuterValidationStateStyles },
        runtimeProps: { labelPlacement: 'outer' },
        meta: {
            sizes: ['xl', 'l', 'm', 's', 'xs'],
            hintPlacements: ['outer'],
        },
    },
    DefaultLabelInner: {
        defaults: { size: 'l', validationState: 'default' },
        styles: { size: defaultLabelInnerSizeStyles, validationState: defaultLabelInnerValidationStateStyles },
        runtimeProps: { labelPlacement: 'inner' },
        meta: {
            sizes: ['xl', 'l', 'm', 's'],
            hintPlacements: ['inner', 'outer'],
        },
    },
    DefaultLabelNone: {
        defaults: { size: 'l', validationState: 'default' },
        styles: { size: defaultLabelNoneSizeStyles, validationState: defaultLabelNoneValidationStateStyles },
        runtimeProps: { labelPlacement: 'none' },
        meta: {
            sizes: ['xl', 'l', 'm', 's', 'xs'],
            hintPlacements: ['inner'],
        },
    },
    ClearLabelOuter: {
        defaults: { size: 'l', validationState: 'default' },
        styles: { size: clearLabelOuterSizeStyles, validationState: clearLabelOuterValidationStateStyles },
        runtimeProps: { labelPlacement: 'outer' },
        meta: {
            sizes: ['xl', 'l', 'm', 's', 'xs'],
            hintPlacements: ['outer'],
        },
    },
    ClearLabelInner: {
        defaults: { size: 'l', validationState: 'default' },
        styles: { size: clearLabelInnerSizeStyles, validationState: clearLabelInnerValidationStateStyles },
        runtimeProps: { labelPlacement: 'inner' },
        meta: {
            sizes: ['xl', 'l', 'm', 's'],
            hintPlacements: ['inner', 'outer'],
        },
    },
    ClearLabelNone: {
        defaults: { size: 'l', validationState: 'default' },
        styles: { size: clearLabelNoneSizeStyles, validationState: clearLabelNoneValidationStateStyles },
        runtimeProps: { labelPlacement: 'none' },
        meta: {
            sizes: ['xl', 'l', 'm', 's', 'xs'],
            hintPlacements: ['inner'],
        },
    },
} as const;

export type TagsInputAppearance = keyof typeof tagsInputConfigurations;
export type TagsInputSize = typeof tagsInputConfigurations[keyof typeof tagsInputConfigurations]['meta']['sizes'][number];
export type TagsInputValidationState = 'default' | 'success' | 'warning' | 'error';

export type TagsInputVariationProps = {
    appearance?: TagsInputAppearance;
    size?: TagsInputSize;
    validationState?: TagsInputValidationState;
};
