import React from 'react';
import type { StoryObj, Meta } from '@storybook/react-vite';
import styled from 'styled-components';
import { InSpacingDecorator } from '@salutejs/plasma-sb-utils';

import { addScrollbar } from './Scrollbar';

const sizes = ['m', 's'] as const;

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
    size?: typeof sizes[number];
};

const scrollbarStyles = {
    s: addScrollbar('s'),
    m: addScrollbar('m'),
};

const StyledContainer = styled.div<{ $size?: StoryPropsDefault['size'] }>`
    height: 400px;
    width: 300px;
    overflow-y: scroll;

    ${({ $size }) => $size && scrollbarStyles[$size]}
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
