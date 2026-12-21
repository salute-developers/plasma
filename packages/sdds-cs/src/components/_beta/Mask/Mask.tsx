import React, { forwardRef } from 'react';
import cls from 'classnames';
import { Mask as CoreMask, withBetaConfig } from '@salutejs/plasma-new-hope/beta';
import type { MaskProps as CoreMaskProps } from '@salutejs/plasma-new-hope/beta';

import hintStyles from './config/Hint.module.css';
import { maskConfigurations } from './Mask.config';
import type { MaskVariationProps } from './Mask.config';
import styles from './Mask.module.css';

type MaskLabel = Omit<NonNullable<CoreMaskProps['label']>, 'placement'>;
type MaskHint = Omit<NonNullable<CoreMaskProps['hint']>, 'size'>;
type MaskConfiguration = typeof maskConfigurations[keyof typeof maskConfigurations];
type MaskDefaultAppearance = typeof maskConfigurations.DefaultLabelOuter.defaults.appearance;

type MaskConfigurationProps<Appearance extends keyof typeof maskConfigurations> = {
    label?: MaskLabel;
    hint?: Omit<MaskHint, 'targetPlacement'> & {
        targetPlacement?: typeof maskConfigurations[Appearance]['meta']['hintPlacements'][number];
    };
    size?: typeof maskConfigurations[Appearance]['meta']['sizes'][number];
} & (Appearance extends MaskDefaultAppearance ? { appearance?: Appearance } : { appearance: Appearance });

type MaskStructureProps = {
    [Appearance in keyof typeof maskConfigurations]: MaskConfigurationProps<Appearance>;
}[keyof typeof maskConfigurations];

type RuntimeMaskProps = CoreMaskProps &
    Required<MaskVariationProps> & {
        _betaConfig: MaskConfiguration;
        _runtimeProps?: { labelPlacement: 'outer' };
    };

const RuntimeMaskAdapter = forwardRef<HTMLInputElement, RuntimeMaskProps>(
    ({ _betaConfig, appearance, size, validationState, rootProps, label, hint, ...rest }, ref) => {
        const sizeStyles = _betaConfig.styles.size;
        const validationStateStyles = _betaConfig.styles.validationState;
        const hasNoneLabel = appearance.endsWith('LabelNone');
        const hintTargetPlacement = hint?.targetPlacement ?? (hasNoneLabel ? 'inner' : undefined);

        return (
            <CoreMask
                {...rest}
                ref={ref}
                label={label}
                hint={
                    hint && {
                        ...hint,
                        targetPlacement: hintTargetPlacement,
                        ...{ _configClassName: hintStyles.hint },
                    }
                }
                rootProps={{
                    ...rootProps,
                    className: cls(
                        sizeStyles[size],
                        validationStateStyles[validationState],
                        styles.root,
                        rootProps?.className,
                    ),
                }}
            />
        );
    },
);

export type MaskProps = Omit<CoreMaskProps, 'label' | 'hint' | '_runtimeProps'> &
    Omit<MaskVariationProps, 'appearance'> &
    MaskStructureProps;

export const Mask = withBetaConfig(RuntimeMaskAdapter, maskConfigurations) as React.ForwardRefExoticComponent<
    React.PropsWithoutRef<MaskProps> & React.RefAttributes<HTMLInputElement>
>;
