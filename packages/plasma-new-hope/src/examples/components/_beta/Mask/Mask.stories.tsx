import React from 'react';
import { useArgs, useEffect } from 'storybook/preview-api';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { action } from 'storybook/actions';
import { disableProps, exampleOnly } from '@salutejs/plasma-sb-utils';
import { PlasmaOutline as PlasmaOutline16 } from '@salutejs/sdds-icons/16/PlasmaOutline';
import { PlasmaOutline as PlasmaOutline24 } from '@salutejs/sdds-icons/24/PlasmaOutline';
import { CloseOutline as CloseOutline16 } from '@salutejs/sdds-icons/16/CloseOutline';
import { CloseOutline as CloseOutline24 } from '@salutejs/sdds-icons/24/CloseOutline';

import type { MaskPatternOptions } from '../../../../components/_beta/Mask';

import { Mask } from './Mask';
import type { MaskProps } from './Mask';
import { maskConfigurations } from './Mask.config';

const StoryMask = (Mask as unknown) as React.ComponentType<
    StoryProps & Pick<MaskProps, 'label' | 'hint' | 'mask' | 'contentBefore' | 'contentAfter'>
>;

type StoryProps = Omit<MaskProps, 'label' | 'hint' | 'onChange' | 'mask' | 'contentBefore' | 'contentAfter'> &
    Partial<Pick<MaskPatternOptions, 'pattern' | 'guide' | 'visibility' | 'showPrefix'>> & {
        appearance: keyof typeof maskConfigurations;
        labelText?: string;
        keepPlaceholder?: boolean;
        outerHintVariant?: 'None' | 'Outer';
        innerHintVariant?: 'None' | 'Outer' | 'Inner';
        fieldHintVariant?: 'None' | 'Inner';
        hintText?: string;
        hasContentBefore?: boolean;
        hasContentAfter?: boolean;
        hasCaption?: boolean;
        hasCounter?: boolean;
        hasTitleCaption?: boolean;
        hasTextBefore?: boolean;
        hasTextAfter?: boolean;
        hasHint?: boolean;
        isOuterLabel?: boolean;
        isInnerLabel?: boolean;
        isNoneLabel?: boolean;
        fieldWidth?: number;
    };

const meta: Meta<StoryProps> = {
    title: '_Beta/Data Entry/Mask',
    component: StoryMask,
    args: {
        pattern: '00000 000 000000000000',
        guide: '0',
        visibility: 'always',
        showPrefix: false,
        appearance: 'DefaultLabelOuter',
        labelText: 'Корреспондентский счёт',
        keepPlaceholder: false,
        placeholder: 'Введите значение',
        caption: 'Вспомогательный текст',
        titleCaption: 'Подпись к полю',
        counter: '0 / 100',
        textBefore: 'До',
        textAfter: 'После',
        size: 'm',
        validationState: 'default',
        disabled: false,
        readOnly: false,
        hasRequiredIndicator: false,
        requiredPlacement: 'right',
        optionalText: 'Необязательно',
        outerHintVariant: 'None',
        innerHintVariant: 'None',
        fieldHintVariant: 'None',
        hintText: 'Подсказка для поля',
        hasContentBefore: false,
        hasContentAfter: false,
        hasCaption: true,
        hasCounter: false,
        hasTitleCaption: false,
        hasTextBefore: false,
        hasTextAfter: false,
        hasHint: false,
        isOuterLabel: true,
        isInnerLabel: false,
        isNoneLabel: false,
        fieldWidth: 320,
        onValueChange: action('onValueChange'),
    },
    argTypes: {
        appearance: {
            name: 'appearance',
            options: Object.keys(maskConfigurations),
            control: 'select',
        },
        validationState: { options: ['default', 'success', 'warning', 'error'], control: 'select' },
        size: { options: ['xl', 'l', 'm', 's', 'xs'], control: 'select' },
        placeholder: { control: 'text' },
        caption: { control: 'text', if: { arg: 'hasCaption' } },
        titleCaption: { control: 'text', if: { arg: 'hasTitleCaption' } },
        counter: { control: 'text', if: { arg: 'hasCounter' } },
        textBefore: { control: 'text', if: { arg: 'hasTextBefore' } },
        textAfter: { control: 'text', if: { arg: 'hasTextAfter' } },
        disabled: { control: 'boolean' },
        readOnly: { control: 'boolean' },
        labelText: { name: 'label', control: 'text' },
        keepPlaceholder: {
            name: 'keepPlaceholder',
            control: 'boolean',
            if: { arg: 'isInnerLabel' },
        },
        requiredPlacement: {
            options: ['left', 'right'],
            control: 'select',
            if: { arg: 'hasRequiredIndicator' },
        },
        hasRequiredIndicator: { control: 'boolean' },
        optionalText: { control: 'text' },
        outerHintVariant: {
            name: 'Hint',
            options: ['None', 'Outer'],
            control: 'select',
            if: { arg: 'isOuterLabel' },
        },
        innerHintVariant: {
            name: 'Hint',
            options: ['None', 'Inner', 'Outer'],
            control: 'select',
            if: { arg: 'isInnerLabel' },
        },
        fieldHintVariant: {
            name: 'Hint',
            options: ['None', 'Inner'],
            control: 'select',
            if: { arg: 'isNoneLabel' },
        },
        hintText: { name: 'hint value', control: 'text', if: { arg: 'hasHint' } },
        ...exampleOnly({
            pattern: { control: 'text' },
            guide: { control: 'text' },
            visibility: { options: ['focus', 'always', 'never'], control: 'select' },
            showPrefix: { control: 'boolean' },
            hasContentBefore: { control: 'boolean' },
            hasContentAfter: { control: 'boolean' },
            hasCaption: { control: 'boolean' },
            hasCounter: { control: 'boolean' },
            hasTitleCaption: { control: 'boolean' },
            hasTextBefore: { control: 'boolean' },
            hasTextAfter: { control: 'boolean' },
            fieldWidth: { control: { type: 'range', min: 160, max: 640, step: 8 } },
        } as const),
        ...disableProps([
            'mask',
            'label',
            'hint',
            'contentBefore',
            'contentAfter',
            'defaultValue',
            'onChange',
            'onValueChange',
            'rootProps',
            'hasHint',
            'isOuterLabel',
            'isInnerLabel',
            'isNoneLabel',
        ]),
    },
};

export default meta;

export const Default: StoryObj<StoryProps> = {
    render: function DefaultStory({
        appearance: appearanceName = 'DefaultLabelOuter',
        labelText = 'Корреспондентский счёт',
        size = 'm',
        validationState = 'default',
        keepPlaceholder,
        outerHintVariant = 'None',
        innerHintVariant = 'None',
        fieldHintVariant = 'None',
        hintText,
        hasContentBefore,
        hasContentAfter,
        hasCaption,
        hasCounter,
        hasTitleCaption,
        hasTextBefore,
        hasTextAfter,
        hasHint: currentHasHint,
        isOuterLabel: currentIsOuterLabel,
        isInnerLabel: currentIsInnerLabel,
        isNoneLabel: currentIsNoneLabel,
        fieldWidth = 320,
        pattern = '',
        guide,
        visibility,
        showPrefix,
        onValueChange,
        ...args
    }) {
        const [, updateArgs] = useArgs<StoryProps>();
        const configuration = maskConfigurations[appearanceName];
        const { runtimeProps } = configuration;
        const { hintPlacements } = configuration.meta;
        const { labelPlacement } = runtimeProps;
        const isOuterLabel = labelPlacement === 'outer';
        const isInnerLabel = labelPlacement === 'inner';
        const isNoneLabel = labelPlacement === 'none';
        const availableSizes: readonly string[] = configuration.meta.sizes;
        const resolvedSize = availableSizes.includes(size) ? size : 'm';
        const hintVariant = { outer: outerHintVariant, inner: innerHintVariant, none: fieldHintVariant }[
            labelPlacement
        ];
        const hintPlacement = hintVariant === 'Outer' ? 'outer' : 'inner';
        const hasHint = hintVariant !== 'None' && (hintPlacements as readonly string[]).includes(hintPlacement);
        const BeforeIcon = resolvedSize === 'xs' ? PlasmaOutline16 : PlasmaOutline24;
        const AfterIcon = resolvedSize === 'xs' ? CloseOutline16 : CloseOutline24;

        useEffect(() => {
            const nextArgs: { -readonly [Key in keyof StoryProps]?: StoryProps[Key] } = {};
            if (resolvedSize !== size) {
                nextArgs.size = resolvedSize;
            }
            if (currentIsOuterLabel !== isOuterLabel) {
                nextArgs.isOuterLabel = isOuterLabel;
            }
            if (currentIsInnerLabel !== isInnerLabel) {
                nextArgs.isInnerLabel = isInnerLabel;
            }
            if (currentIsNoneLabel !== isNoneLabel) {
                nextArgs.isNoneLabel = isNoneLabel;
            }
            if (currentHasHint === hasHint && Object.keys(nextArgs).length === 0) {
                return;
            }
            updateArgs({ hasHint, ...nextArgs });
        }, [
            currentHasHint,
            currentIsOuterLabel,
            currentIsInnerLabel,
            currentIsNoneLabel,
            hasHint,
            isOuterLabel,
            isInnerLabel,
            isNoneLabel,
            resolvedSize,
            size,
            updateArgs,
        ]);

        return (
            <div style={{ width: fieldWidth, maxWidth: '100%', paddingRight: '3rem' }}>
                <StoryMask
                    {...args}
                    appearance={appearanceName}
                    size={resolvedSize}
                    validationState={validationState}
                    label={{
                        value: labelText,
                        keepPlaceholder: labelPlacement === 'inner' && keepPlaceholder,
                    }}
                    hint={
                        hasHint
                            ? {
                                  value: hintText,
                                  targetPlacement: hintVariant === 'Outer' ? 'outer' : 'inner',
                              }
                            : undefined
                    }
                    caption={hasCaption ? args.caption : undefined}
                    counter={hasCounter ? args.counter : undefined}
                    titleCaption={hasTitleCaption ? args.titleCaption : undefined}
                    textBefore={hasTextBefore ? args.textBefore : undefined}
                    textAfter={hasTextAfter ? args.textAfter : undefined}
                    contentBefore={hasContentBefore ? <BeforeIcon aria-hidden="true" /> : undefined}
                    contentAfter={hasContentAfter ? <AfterIcon aria-hidden="true" /> : undefined}
                    mask={{ pattern, guide, visibility, showPrefix }}
                    onValueChange={onValueChange}
                />
            </div>
        );
    },
};
