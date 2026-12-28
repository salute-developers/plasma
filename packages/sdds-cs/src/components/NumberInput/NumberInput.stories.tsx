import React from 'react';
import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { getNumberInputStories } from '@salutejs/plasma-sb-utils';

import { InformationWrapper } from '../InformationWrapper';

import { NumberInput } from './NumberInput';
import { config } from './NumberInput.config';

type NumberInputProps = ComponentProps<typeof NumberInput>;

type WithInformationWrapperProps = NumberInputProps & {
    label?: string;
    titleCaption?: string;
    leftHelper?: string;
    rightHelper?: string;
    hintText?: string;
    hasRequiredIndicator?: boolean;
};

const { meta: META, Default, DisplayWithoutValue } = getNumberInputStories({
    component: NumberInput,
    componentConfig: config,
    defaultArgs: {
        size: 's',
        segmentation: 'solid',
        width: 120,
    },
    disablePropsList: ['segmentation'],
});

const meta: Meta<NumberInputProps> = {
    ...META,
    title: 'Data Entry/NumberInput',
};

export default meta;

export { Default, DisplayWithoutValue };

export const WithInformationWrapper: StoryObj<WithInformationWrapperProps> = {
    render: (args) => {
        const { label, titleCaption, leftHelper, rightHelper, hintText, hasRequiredIndicator, width, ...rest } = args;
        const inputId = 'example-id-number-input';

        return (
            <InformationWrapper
                size={rest.size}
                label={label}
                labelHtmlFor={inputId}
                titleCaption={titleCaption}
                leftHelper={leftHelper}
                rightHelper={rightHelper}
                hintText={hintText}
                hasRequiredIndicator={hasRequiredIndicator}
                disabled={rest.disabled}
                style={{ width }}
            >
                {Default.render({ ...rest, id: inputId })}
            </InformationWrapper>
        );
    },
    args: {
        label: 'Количество',
        titleCaption: 'Необязательно',
        leftHelper: 'От 0 до 9',
        rightHelper: 'Шаг 1',
        hintText: 'Текст подсказки',
        hasRequiredIndicator: false,
        isManualInput: true,
        width: 320,
    },
    argTypes: {
        label: { control: { type: 'text' } },
        titleCaption: { control: { type: 'text' } },
        leftHelper: { control: { type: 'text' } },
        rightHelper: { control: { type: 'text' } },
        hintText: { control: { type: 'text' } },
        hasRequiredIndicator: { control: { type: 'boolean' } },
    },
};
