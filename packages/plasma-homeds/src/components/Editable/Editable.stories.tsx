import React, { useState } from 'react';
import type { StoryObj, Meta } from '@storybook/react-vite';
import { InSpacingDecorator, disableProps } from '@salutejs/plasma-sb-utils';
import { IconEditOutline } from '@salutejs/plasma-icons';

import { H2, H3 } from '../Typography';

import { Editable } from '.';

const longValue = 'Очень длинное название документа, которое не помещается в одну строку';
const defaultPlaceholder = 'Введите текст';

const variants = [
    {
        name: 'H2',
        textComponent: H2,
        value: 'Header 2',
    },
    {
        name: 'H3',
        textComponent: H3,
        value: 'Header 3',
    },
];

const meta: Meta<typeof Editable> = {
    title: 'Data Entry/Editable',
    decorators: [InSpacingDecorator],
    component: Editable,
    args: {
        placeholder: defaultPlaceholder,
    },
    argTypes: {
        ...disableProps([
            'ref',
            'theme',
            'as',
            'forwardedAs',
            'textComponent',
            'icon',
            'onChange',
            'onBlur',
            'onPaste',
            'value',
            'view',
            'size',
        ]),
    },
};

export default meta;

type ExampleProps = typeof variants[number] & {
    multiline?: boolean;
    maxWidth?: string;
    placeholder?: string;
};

const Example = ({
    name,
    textComponent,
    value,
    multiline,
    maxWidth,
    placeholder = defaultPlaceholder,
}: ExampleProps) => {
    const [text, setText] = useState(value);

    return (
        <div>
            <div style={{ marginBottom: '0.5rem', opacity: 0.56 }}>{name}</div>
            <Editable
                style={{ maxWidth }}
                multiline={multiline}
                icon={<IconEditOutline size="s" color="inherit" />}
                textComponent={textComponent}
                value={text}
                placeholder={placeholder}
                onChange={(event) => setText(event.target.textContent || '')}
            />
        </div>
    );
};

export const Default: StoryObj<typeof Editable> = {
    render: ({ placeholder, multiline }) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {variants.map((variant) => (
                <Example key={variant.name} {...variant} placeholder={placeholder} multiline={multiline} />
            ))}
        </div>
    ),
};

export const Multiline: StoryObj<typeof Editable> = {
    args: {
        multiline: true,
    },
    render: ({ multiline, placeholder }) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {variants.map((variant) => (
                <Example
                    key={variant.name}
                    {...variant}
                    value={longValue}
                    multiline={multiline}
                    placeholder={placeholder}
                    maxWidth="20rem"
                />
            ))}
        </div>
    ),
};
