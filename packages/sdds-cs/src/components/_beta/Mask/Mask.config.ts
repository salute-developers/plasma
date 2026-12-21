import defaultSizeStyles from './config/DefaultSize.module.css';
import defaultViewStyles from './config/DefaultView.module.css';
import clearSizeStyles from './config/ClearSize.module.css';
import clearViewStyles from './config/ClearView.module.css';

export const maskConfigurations = {
    DefaultLabelOuter: {
        defaults: { appearance: 'DefaultLabelOuter', size: 's', validationState: 'default' },
        styles: { size: defaultSizeStyles, validationState: defaultViewStyles },
        runtimeProps: { labelPlacement: 'outer' },
        meta: {
            sizes: ['m', 's'],
            hintPlacements: ['outer'],
        },
    },
    ClearLabelOuter: {
        defaults: { size: 's', validationState: 'default' },
        styles: { size: clearSizeStyles, validationState: clearViewStyles },
        runtimeProps: { labelPlacement: 'outer' },
        meta: {
            sizes: ['s'],
            hintPlacements: ['outer'],
        },
    },
} as const;

export type MaskAppearance = keyof typeof maskConfigurations;
export type MaskSize = typeof maskConfigurations[keyof typeof maskConfigurations]['meta']['sizes'][number];
export type MaskValidationState = 'default' | 'error';

export type MaskVariationProps = {
    appearance?: MaskAppearance;
    size?: MaskSize;
    validationState?: MaskValidationState;
};
