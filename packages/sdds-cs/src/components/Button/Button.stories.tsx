import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { getButtonStories } from '@salutejs/plasma-sb-utils';

import { Counter } from '../Counter/Counter';

import { Button } from './Button';
import { config } from './Button.config';

type ButtonProps = ComponentProps<typeof Button>;

const { meta: META, Default, WithValue } = getButtonStories({
    component: Button,
    componentConfig: config,
    additionalComponents: {
        Counter,
    },
    defaultArgs: {
        view: 'accent',
    },
    disablePropsList: ['enableCounter', 'disabled'],
});

const meta: Meta<ButtonProps> = {
    ...META,
    title: 'Data Entry/Button',
};

export default meta;

export { Default, WithValue };

export const Responsive: StoryObj<ButtonProps> = {
    ...Default,
    args: {
        ...Default.args,
        responsive: true,
    },
    argTypes: {
        ...Default.argTypes,
        responsive: {
            control: { type: 'boolean' },
        },
    },
    parameters: {
        docs: {
            description: {
                story:
                    'При `responsive` размер задаёт ширина viewport: до 559px — `m`, от 560px — `s`. Проп `size` не действует.',
            },
        },
    },
};
