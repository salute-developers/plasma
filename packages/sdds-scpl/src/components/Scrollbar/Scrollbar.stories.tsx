import React from 'react';
import type { StoryObj, Meta } from '@storybook/react-vite';
import styled from 'styled-components';
import { InSpacingDecorator } from '@salutejs/plasma-sb-utils';

import { addScrollbar } from './Scrollbar';

const sizes = ['m', 's'];

const meta: Meta = {
    title: 'Navigation/Scrollbar',
    decorators: [InSpacingDecorator],
    argTypes: {
        size: {
            options: sizes,
            control: {
                type: 'select',
            },
        },
    },
};

export default meta;

type StoryPropsDefault = {
    size?: 'm' | 's';
};

const StyledContainer = styled.div<{ $size: StoryPropsDefault['size'] }>`
    height: 400px;
    width: 300px;
    overflow-y: scroll;

    ${({ $size }) => ($size === 's' || $size === 'm') && addScrollbar($size)}
`;

export const Default: StoryObj<StoryPropsDefault> = {
    args: {
        size: 's',
    },
    render: ({ size }) => (
        <StyledContainer $size={size}>
            <div>
                {Array.from({ length: 50 }, (_, i) => (
                    <div key={i} style={{ padding: '10px', borderBottom: '1px solid #ccc' }}>
                        Item {i + 1}
                    </div>
                ))}
            </div>
        </StyledContainer>
    ),
};
