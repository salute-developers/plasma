import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useArgs, useEffect, useRef, useState } from 'storybook/preview-api';
import { action } from 'storybook/actions';
import { disableProps, exampleOnly } from '@salutejs/plasma-sb-utils';
import { PlasmaOutline as PlasmaOutline16 } from '@salutejs/sdds-icons/16/PlasmaOutline';
import { PlasmaOutline as PlasmaOutline24 } from '@salutejs/sdds-icons/24/PlasmaOutline';
import { DisclosureDownOutline as DisclosureDownOutline16 } from '@salutejs/sdds-icons/16/DisclosureDownOutline';
import { DisclosureDownOutline as DisclosureDownOutline24 } from '@salutejs/sdds-icons/24/DisclosureDownOutline';
import { CloseOutline as CloseOutline16 } from '@salutejs/sdds-icons/16/CloseOutline';
import { CloseOutline as CloseOutline24 } from '@salutejs/sdds-icons/24/CloseOutline';

import { TagsInput } from './TagsInput';
import type { TagsInputProps } from './TagsInput';
import { tagsInputConfigurations } from './TagsInput.config';

const StoryTagsInput = (TagsInput as unknown) as React.ComponentType<
    StoryProps & Pick<TagsInputProps, 'label' | 'hint' | 'contentBefore' | 'contentAfter'>
>;

type StoryProps = Omit<
    TagsInputProps,
    'hasRequiredIndicator' | 'optionalText' | 'hint' | 'contentBefore' | 'contentAfter' | 'label'
> & {
    appearance: keyof typeof tagsInputConfigurations;
    hasRequiredIndicator?: boolean;
    optionalText?: string;
    chipClickArea?: 'close-icon' | 'full';
    chipMaxWidth?: number;
    chipContainerMaxWidth?: number;
    hasCustomChipCounter?: boolean;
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
    title: '_Beta/Data Entry/TagsInput',
    component: StoryTagsInput,
    args: {
        appearance: 'DefaultLabelOuter',
        validationState: 'default',
        size: 'm',
        labelText: 'Название поля',
        placeholder: 'Введите значение',
        value: '',
        chips: {
            value: [
                { value: 'first', label: 'Первый' },
                { value: 'second', label: 'Второй' },
                { value: 'third', label: 'Третий' },
            ],
            onRemove: action('chips.onRemove'),
        },
        chipClickArea: 'close-icon',
        chipMaxWidth: 160,
        chipContainerMaxWidth: 240,
        hasCustomChipCounter: false,
        singleLine: false,
        textOverflow: 'ellipsis',
        hidePlaceholderOnChips: true,
        caption: 'Вспомогательный текст',
        titleCaption: 'Подпись к полю',
        counter: '0 / 100',
        textBefore: 'До',
        textAfter: 'После',
        disabled: false,
        readOnly: false,
        keepPlaceholder: false,
        requiredPlacement: 'right',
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
        onChange: action('onChange'),
    },
    argTypes: {
        appearance: {
            name: 'appearance',
            options: Object.keys(tagsInputConfigurations),
            control: 'select',
        },
        validationState: { options: ['default', 'success', 'warning', 'error'], control: 'select' },
        size: { options: ['xl', 'l', 'm', 's', 'xs'], control: 'select' },
        hasRequiredIndicator: { control: 'boolean' },
        requiredPlacement: {
            options: ['left', 'right'],
            control: 'select',
            if: { arg: 'hasRequiredIndicator' },
        },
        singleLine: { control: 'boolean' },
        textOverflow: { options: ['ellipsis', 'none'], control: 'select' },
        hidePlaceholderOnChips: { control: 'boolean' },
        maxHeight: { control: { type: 'number', min: 0 } },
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
            chipClickArea: { name: 'chips clickArea', options: ['close-icon', 'full'], control: 'select' },
            chipMaxWidth: {
                name: 'chips maxWidth',
                control: { type: 'range', min: 40, max: 240, step: 4 },
            },
            chipContainerMaxWidth: {
                name: 'chips containerMaxWidth',
                control: { type: 'range', min: 80, max: 480, step: 8 },
            },
            hasCustomChipCounter: { name: 'custom chips counter', control: 'boolean' },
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
            'value',
            'chips',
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
        chips,
        chipClickArea = 'close-icon',
        chipMaxWidth = 160,
        chipContainerMaxWidth = 240,
        hasCustomChipCounter = false,
        onKeyDown,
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
        value: initialValue,
        ...args
    }) {
        const [, updateArgs] = useArgs<StoryProps>();
        const nextChip = useRef(1);
        const [hasText, setHasText] = useState(() => String(initialValue ?? '').length > 0);
        const [chipValues, setChipValues] = useState(() => chips?.value ?? []);
        const filled = hasText || chipValues.length > 0;
        const configuration = tagsInputConfigurations[appearanceName];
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
        const DownIcon = resolvedSize === 'xs' ? DisclosureDownOutline16 : DisclosureDownOutline24;
        const CloseIcon = resolvedSize === 'xs' ? CloseOutline16 : CloseOutline24;
        const AfterIcon = appearanceName.startsWith('Clear') ? CloseIcon : DownIcon;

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
                <StoryTagsInput
                    {...args}
                    appearance={appearanceName}
                    size={resolvedSize}
                    validationState={validationState}
                    defaultValue={String(initialValue ?? '')}
                    chips={{
                        ...chips,
                        value: chipValues,
                        clickArea: chipClickArea,
                        maxWidth: chipMaxWidth,
                        containerMaxWidth: chipContainerMaxWidth,
                        renderCounter: hasCustomChipCounter ? (count) => <strong>Скрыто: {count}</strong> : undefined,
                        onRemove: (value) => {
                            chips?.onRemove?.(value);
                            setChipValues((previous) => previous.filter((chip) => chip.value !== value));
                        },
                    }}
                    onKeyDown={(event) => {
                        onKeyDown?.(event);
                        if (
                            event.defaultPrevented ||
                            event.key !== 'Enter' ||
                            args.disabled ||
                            args.readOnly ||
                            event.nativeEvent.isComposing
                        ) {
                            return;
                        }
                        const label = event.currentTarget.value.trim();
                        if (!label) {
                            return;
                        }
                        event.preventDefault();
                        while (chipValues.some((chip) => chip.value === `tag-${nextChip.current}`)) {
                            nextChip.current += 1;
                        }
                        const value = `tag-${nextChip.current++}`;
                        event.currentTarget.value = '';
                        setHasText(false);
                        setChipValues((previous) => [...previous, { value, label }]);
                    }}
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
                    onChange={(event) => {
                        const nextHasText = event.currentTarget.value.length > 0;
                        if (nextHasText !== hasText) {
                            setHasText(nextHasText);
                        }
                        onChange?.(event);
                    }}
                />
            </div>
        );
    },
};
