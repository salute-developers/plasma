import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { action } from 'storybook/actions';
import { disableProps, exampleOnly } from '@salutejs/plasma-sb-utils';
import type { MaskPatternOptions } from '@salutejs/plasma-new-hope/beta';

import { Mask } from './Mask';
import type { MaskProps } from './Mask';

const StoryMask = (Mask as unknown) as React.ComponentType<StoryProps & Pick<MaskProps, 'label' | 'hint' | 'mask'>>;

type StoryProps = Omit<MaskProps, 'label' | 'hint' | 'mask'> &
    Partial<Pick<MaskPatternOptions, 'pattern' | 'guide' | 'visibility' | 'showPrefix'>> & {
        labelText?: string;
        hintText?: string;
        hasHint?: boolean;
        fieldWidth?: number;
    };

const meta: Meta<StoryProps> = {
    title: '_Beta/Data Entry/Mask',
    component: StoryMask,
    args: {
        appearance: 'DefaultLabelOuter',
        size: 's',
        validationState: 'default',
        labelText: 'Корреспондентский счёт',
        pattern: '00000 000 000000000000',
        guide: '0',
        visibility: 'always',
        showPrefix: false,
        placeholder: 'Введите значение',
        caption: 'Вспомогательный текст',
        optionalText: 'Необязательно',
        disabled: false,
        readOnly: false,
        hasRequiredIndicator: false,
        requiredPlacement: 'right',
        hintText: 'Подсказка для поля',
        hasHint: false,
        fieldWidth: 320,
        onValueChange: action('onValueChange'),
    },
    argTypes: {
        fieldWidth: { control: { type: 'range', min: 160, max: 640, step: 8 } },
        appearance: {
            options: ['DefaultLabelOuter', 'ClearLabelOuter'],
            control: 'select',
        },
        size: { options: ['m', 's'], control: 'select' },
        validationState: { options: ['default', 'error'], control: 'select' },
        labelText: { name: 'label', control: 'text' },
        placeholder: { control: 'text' },
        caption: { control: 'text' },
        optionalText: { control: 'text' },
        disabled: { control: 'boolean' },
        readOnly: { control: 'boolean' },
        hasRequiredIndicator: { control: 'boolean' },
        requiredPlacement: {
            options: ['left', 'right'],
            control: 'select',
            if: { arg: 'hasRequiredIndicator' },
        },
        hintText: { name: 'hint value', control: 'text', if: { arg: 'hasHint' } },
        ...exampleOnly({
            pattern: { control: 'text' },
            guide: { control: 'text' },
            visibility: { options: ['focus', 'always', 'never'], control: 'select' },
            showPrefix: { control: 'boolean' },
            hasHint: { control: 'boolean' },
        } as const),
        ...disableProps(['mask', 'label', 'hint', 'defaultValue', 'onChange', 'onValueChange', 'rootProps']),
    },
};

export default meta;

export const Default: StoryObj<StoryProps> = {
    render: function DefaultStory({
        appearance = 'DefaultLabelOuter',
        size = 's',
        labelText = 'Корреспондентский счёт',
        pattern = '',
        guide,
        visibility,
        showPrefix,
        hintText,
        hasHint,
        fieldWidth = 320,
        ...args
    }) {
        const resolvedSize = appearance === 'ClearLabelOuter' ? 's' : size;

        return (
            <div style={{ width: fieldWidth, maxWidth: '100%', padding: '3rem' }}>
                <StoryMask
                    {...args}
                    appearance={appearance}
                    size={resolvedSize}
                    label={{ value: labelText }}
                    hint={hasHint ? { value: hintText, targetPlacement: 'outer' } : undefined}
                    mask={{ pattern, guide, visibility, showPrefix }}
                />
            </div>
        );
    },
};
