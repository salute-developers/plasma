import React, { useEffect } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useArgs } from 'storybook/preview-api';
import { disableProps, exampleOnly } from '@salutejs/plasma-sb-utils';
import { PlasmaOutline as PlasmaOutline16 } from '@salutejs/sdds-icons/16/PlasmaOutline';
import { PlasmaOutline as PlasmaOutline24 } from '@salutejs/sdds-icons/24/PlasmaOutline';
import { CloseOutline as CloseOutline16 } from '@salutejs/sdds-icons/16/CloseOutline';
import { CloseOutline as CloseOutline24 } from '@salutejs/sdds-icons/24/CloseOutline';

import { TextField } from './TextField';
import type { TextFieldProps } from './TextField';
import { textFieldConfigurations } from './TextField.config';

// Storybook combines controls into one object, while the component API uses appearance to select the structure.
const StoryTextField = (TextField as unknown) as React.ComponentType<
    StoryProps & Pick<TextFieldProps, 'label' | 'hint' | 'contentBefore' | 'contentAfter'>
>;

type StoryProps = Omit<
    TextFieldProps,
    'hasRequiredIndicator' | 'optionalText' | 'hint' | 'contentBefore' | 'contentAfter' | 'label'
> & {
    appearance: keyof typeof textFieldConfigurations;
    hasRequiredIndicator?: boolean;
    optionalText?: string;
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
    title: '_Beta/Data Entry/TextField',
    component: StoryTextField,
    args: {
        appearance: 'DefaultLabelOuter',
        validationState: 'default',
        size: 'm',
        labelText: 'Название поля',
        placeholder: 'Введите значение',
        value: '',
        caption: 'Вспомогательный текст',
        titleCaption: 'Подпись к полю',
        counter: '0 / 100',
        textBefore: 'До',
        textAfter: 'После',
        disabled: false,
        readOnly: false,
        keepPlaceholder: false,
        requiredIndicatorPlacement: 'right',
        hasRequiredIndicator: false,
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
    },
    argTypes: {
        appearance: {
            name: 'appearance',
            options: Object.keys(textFieldConfigurations),
            control: 'select',
        },
        validationState: { options: ['default', 'success', 'warning', 'error'], control: 'select' },
        size: {
            options: ['xl', 'l', 'm', 's', 'xs'],
            control: 'select',
        },
        hasRequiredIndicator: {
            name: 'hasRequiredIndicator',
            control: 'boolean',
        },
        requiredIndicatorPlacement: {
            options: ['left', 'right'],
            control: 'select',
            if: { arg: 'hasRequiredIndicator' },
        },
        value: { control: 'text' },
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
        optionalText: { name: 'optionalText', control: 'text' },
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
            'label',
            'hint',
            'contentBefore',
            'contentAfter',
            'rootProps',
            'defaultValue',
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
        labelText = 'Название поля',
        size = 'm',
        validationState = 'default',
        keepPlaceholder,
        hasRequiredIndicator = false,
        optionalText = 'Необязательно',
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
        onChange,
        ...args
    }) {
        const [, updateArgs] = useArgs<StoryProps>();
        const filled = String(args.value ?? '').length > 0;
        const configuration = textFieldConfigurations[appearanceName];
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

        // Условия Storybook читают args: синхронизируем видимость настроек с активными селекторами.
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
            if (!filled && (validationState === 'success' || validationState === 'warning')) {
                nextArgs.validationState = 'default';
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
            filled,
            hasHint,
            isOuterLabel,
            isInnerLabel,
            isNoneLabel,
            resolvedSize,
            size,
            updateArgs,
            validationState,
        ]);

        return (
            <div style={{ width: fieldWidth, maxWidth: '100%', paddingRight: '3rem' }}>
                <StoryTextField
                    {...args}
                    appearance={appearanceName}
                    size={resolvedSize}
                    validationState={validationState}
                    label={{
                        value: labelText,
                        keepPlaceholder: labelPlacement === 'inner' && keepPlaceholder,
                    }}
                    hasRequiredIndicator={hasRequiredIndicator}
                    optionalText={optionalText}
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
                    onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                        updateArgs({ value: event.currentTarget.value });
                        onChange?.(event);
                    }}
                />
            </div>
        );
    },
};
