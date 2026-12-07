import React, { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { disableProps, getButtonStories } from '@salutejs/plasma-sb-utils';
import { IconMic } from '@salutejs/plasma-icons';

import { Counter } from '../Counter';

import { Button } from './Button';
import { config } from './Button.config';

type ButtonProps = ComponentProps<typeof Button>;

// plasma-icons: xs=16, s=24
const iconSizeMap: Record<string, 'xs' | 's'> = {
    xs: 'xs',
    s: 's',
    m: 's',
    l: 's',
    xl: 's',
};

// createDefaultStory рендерит <Icon size={buttonSize} />, а не Icon(buttonSize)
const Icon = ({ size }: { size?: string }) => <IconMic size={(size && iconSizeMap[size]) ?? 's'} color="inherit" />;

const { meta: META, Default, WithValue } = getButtonStories({
    component: Button,
    componentConfig: config,
    additionalArgTypes: {
        appearance: {
            options: ['default', 'outline'],
            control: {
                type: 'select',
            },
        },
    },
    additionalComponents: {
        Counter,
        Icon,
    },
});

const meta: Meta<ButtonProps> = {
    ...META,
    title: 'Data Entry/Button',
};

const Outline: StoryObj<ButtonProps> = {
    ...Default,
    args: {
        ...Default.args,
        appearance: 'outline',
        view: 'secondary',
        size: 'm',
    },
    argTypes: {
        ...Default.argTypes,
        ...disableProps(['children', 'appearance', 'view']),
        size: {
            options: ['xl', 'l', 'm', 's', 'xs'],
            control: { type: 'select' },
        },
    },
};

export default meta;

export { Default, WithValue, Outline };
