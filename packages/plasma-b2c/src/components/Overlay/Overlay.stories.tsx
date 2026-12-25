import React, { useState } from 'react';
import styled from 'styled-components';
import type { ComponentProps } from 'react';
import type { StoryObj, Meta } from '@storybook/react-vite';
import { action } from 'storybook/actions';
import { disableProps, InSpacingDecorator } from '@salutejs/plasma-sb-utils';
import { overlaySoft } from '@sddsjs/plasma_b2c';

import { Button } from '../Button';

import { Overlay } from '.';

const onOverlayClick = action('onOverlayClick');

export default {
    title: 'Overlay/Overlay',
    decorators: [InSpacingDecorator],
    argTypes: {
        isClickable: {
            control: {
                type: 'boolean',
            },
            table: { defaultValue: { summary: true } },
        },
        withBlur: {
            control: {
                type: 'boolean',
            },
            table: { defaultValue: { summary: false } },
        },
        ...disableProps(['onOverlayClick', 'zIndex']),
    },
} as Meta;

type StoryOverlayProps = ComponentProps<typeof Overlay>;

const StyledButton = styled(Button)`
    margin: 1rem;
    width: 15rem;
`;

const StyledCloseButton = styled(Button)`
    position: fixed;
    top: 50%;
    left: 50%;
    z-index: 101;
    transform: translate(-50%, -50%);
    width: 15rem;
`;

const StoryDefault = (props: StoryOverlayProps) => {
    const [isVisible, setIsVisible] = useState(false);

    return (
        <>
            <StyledButton text="Показать overlay" onClick={() => setIsVisible(true)} />
            {isVisible && (
                <>
                    <Overlay {...props} />
                    <StyledCloseButton text=" Скрыть overlay" onClick={() => setIsVisible(false)} />
                </>
            )}
        </>
    );
};

export const Default: StoryObj<StoryOverlayProps> = {
    args: {
        zIndex: '100',
        backgroundColorProperty: overlaySoft,
        withBlur: false,
        transparent: false,
        isClickable: true,
        onOverlayClick,
    },
    render: (args) => <StoryDefault {...args} />,
};
