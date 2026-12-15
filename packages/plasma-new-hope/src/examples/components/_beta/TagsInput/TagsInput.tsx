import React, { forwardRef } from 'react';
import cls from 'classnames';

import { withBetaConfig } from '../../../../engines';
import { TagsInput as CoreTagsInput } from '../../../../components/_beta/TagsInput';
import type { TagsInputProps as CoreTagsInputProps } from '../../../../components/_beta/TagsInput';

import hintStyles from './config/Hint.module.css';
import { tagsInputConfigurations } from './TagsInput.config';
import type { TagsInputVariationProps } from './TagsInput.config';

type TagsInputLabel = Omit<NonNullable<CoreTagsInputProps['label']>, 'placement'>;
type TagsInputHint = Omit<NonNullable<CoreTagsInputProps['hint']>, 'size'>;
type TagsInputConfiguration = typeof tagsInputConfigurations[keyof typeof tagsInputConfigurations];
type TagsInputDefaultAppearance = typeof tagsInputConfigurations.DefaultLabelOuter.defaults.appearance;

type TagsInputConfigurationProps<Appearance extends keyof typeof tagsInputConfigurations> = {
    label?: TagsInputLabel;
    hint?: Omit<TagsInputHint, 'targetPlacement'> & {
        targetPlacement?: typeof tagsInputConfigurations[Appearance]['meta']['hintPlacements'][number];
    };
    size?: typeof tagsInputConfigurations[Appearance]['meta']['sizes'][number];
} & (Appearance extends TagsInputDefaultAppearance ? { appearance?: Appearance } : { appearance: Appearance });

type TagsInputStructureProps = {
    [Appearance in keyof typeof tagsInputConfigurations]: TagsInputConfigurationProps<Appearance>;
}[keyof typeof tagsInputConfigurations];

type RuntimeTagsInputProps = CoreTagsInputProps &
    Required<TagsInputVariationProps> & {
        _betaConfig: TagsInputConfiguration;
    };

const RuntimeTagsInputAdapter = forwardRef<HTMLInputElement, RuntimeTagsInputProps>(
    ({ _betaConfig, appearance, size, validationState, rootProps, label, hint, ...rest }, ref) => {
        const sizeStyles = _betaConfig.styles.size;
        const validationStateStyles = _betaConfig.styles.validationState;
        const hasNoneLabel = appearance.endsWith('LabelNone');
        const hintTargetPlacement = hint?.targetPlacement ?? (hasNoneLabel ? 'inner' : undefined);

        return (
            <CoreTagsInput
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
                    className: cls(sizeStyles[size], validationStateStyles[validationState], rootProps?.className),
                }}
            />
        );
    },
);

export type TagsInputProps = Omit<CoreTagsInputProps, 'label' | 'hint' | '_runtimeProps'> &
    Omit<TagsInputVariationProps, 'appearance'> &
    TagsInputStructureProps;

export const TagsInput = withBetaConfig(
    RuntimeTagsInputAdapter,
    tagsInputConfigurations,
) as React.ForwardRefExoticComponent<React.PropsWithoutRef<TagsInputProps> & React.RefAttributes<HTMLInputElement>>;
