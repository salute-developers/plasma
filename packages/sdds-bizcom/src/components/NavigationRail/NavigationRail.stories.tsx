import React from 'react';
import type { ComponentProps } from 'react';
import type { StoryObj, Meta } from '@storybook/react-vite';
import { action } from 'storybook/actions';
import { useArgs } from 'storybook/preview-api';
import styled from 'styled-components';
import { InSpacingDecorator } from '@salutejs/plasma-sb-utils';
import { IconBlankDocOutline, IconBlankOutline } from '@salutejs/plasma-icons';

import { Button } from '../Button';

import { NavigationRail } from './NavigationRail';

const size: Array<string> = ['s', 'm', 'l'];

const Container = styled.div`
    width: 100%;
    height: 100vh;
    margin: -1rem;
    transform: translateZ(0);
`;

const SlotContainer = styled.div`
    padding: 2px;
    min-height: 24px;
    overflow: hidden;
`;

const ContentLeft = styled.div`
    background-color: #99999950;
    width: 100%;
    height: 100%;
    border-radius: 0.375rem;
`;

const sections = [
    {
        items: [{ label: 'Item 0', icon: <IconBlankOutline />, onClick: action('Item 0 clicked') }],
    },
    {
        label: 'Section 1',
        items: [
            {
                label: 'Item 1 Selected',
                icon: <IconBlankOutline />,
                selected: true,
                onClick: action('Item 1 clicked'),
            },
            { label: 'Item 2', icon: <IconBlankOutline />, onClick: action('Item 2 clicked') },
            {
                label: 'Item 4',
                icon: <IconBlankOutline />,
                onClick: action('Item 4 clicked'),
                disabled: true,
            },
            { label: 'Item 5', icon: <IconBlankOutline />, onClick: action('Item 5 clicked') },
            {
                label: 'Item 6 Absolute',
                icon: <IconBlankOutline />,
                onClick: action('Item 6 clicked'),
                hasIndicator: true,
                extraPlacement: 'absolute',
            },
            {
                label: 'Item 7 End',
                icon: <IconBlankOutline />,
                onClick: action('Item 7 clicked'),
                counter: 5,
                extraPlacement: 'end',
            },
            {
                label: 'Item 8 None',
                icon: <IconBlankOutline />,
                onClick: action('Item 8 clicked'),
                counter: 5,
                extraPlacement: 'none',
            },
        ],
    },
    {
        label: 'Section 2 Text Long Lorem ipsum dolor sit amet',
        items: [
            {
                label: 'Item 9 Text Long Lorem ipsum dolor sit amet',
                icon: <IconBlankDocOutline />,
                onClick: action('Item 9 clicked'),
            },
        ],
    },
    {
        hasDivider: true,
        items: [{ label: 'Item 10', icon: <IconBlankOutline />, onClick: action('Item 10 clicked') }],
    },
];

type NavigationRailStoryProps = ComponentProps<typeof NavigationRail> & {
    onOpenedChange: (opened: boolean) => void;
};

const NavigationRailDemo = ({ opened = true, onOpenedChange, ...props }: NavigationRailStoryProps) => {
    return (
        <Container>
            <NavigationRail
                {...props}
                opened={opened}
                header={<SlotContainer>Header</SlotContainer>}
                footer={<SlotContainer>Footer</SlotContainer>}
                sections={sections}
                onHide={() => onOpenedChange(false)}
                onOpen={() => onOpenedChange(true)}
            >
                <span>Main content container (can be hidden in drawer and overlay mode)</span>
                <Button onClick={() => onOpenedChange(!opened)}>Toggle</Button>
            </NavigationRail>
        </Container>
    );
};

const NavigationRailWithContentLeft = ({ opened = true, onOpenedChange, ...props }: NavigationRailStoryProps) => {
    return (
        <Container>
            <NavigationRail
                {...props}
                opened={opened}
                onHide={() => onOpenedChange(false)}
                onOpen={() => onOpenedChange(true)}
                sections={[
                    {
                        label: 'Section 1',
                        items: [
                            {
                                label: 'Item 1',
                                contentLeft: <ContentLeft />,
                                onClick: action('Item 1 clicked'),
                                selected: true,
                            },
                            {
                                label: 'Item 2 Absolute',
                                contentLeft: <ContentLeft />,
                                onClick: action('Item 2 clicked'),
                                counter: 1,
                                extraPlacement: 'absolute',
                            },
                            {
                                label: 'Item 3 End',
                                contentLeft: <ContentLeft />,
                                onClick: action('Item 3 clicked'),
                                counter: 1,
                                extraPlacement: 'end',
                            },
                            {
                                label: 'Item 4 None',
                                contentLeft: <ContentLeft />,
                                onClick: action('Item 4 clicked'),
                                hasIndicator: true,
                                extraPlacement: 'none',
                            },
                            {
                                label: 'Item 5',
                                contentLeft: <ContentLeft />,
                                onClick: action('Item 5 clicked'),
                                disabled: true,
                            },
                        ],
                    },
                ]}
            >
                <Button onClick={() => onOpenedChange(!opened)}>Toggle</Button>
            </NavigationRail>
        </Container>
    );
};

const meta: Meta<typeof NavigationRail> = {
    title: 'Layout/NavigationRail',
    component: NavigationRailDemo,
    decorators: [InSpacingDecorator],
    parameters: {
        docs: {
            description: {
                component:
                    'Боковая навигация со сворачиванием и режимами drawer/overlay. Для постоянно развёрнутого меню используйте NavigationDrawer.',
            },
        },
    },
    argTypes: {
        size: {
            options: size,
            control: {
                type: 'select',
            },
        },
        mode: {
            options: ['static', 'drawer', 'overlay'],
            control: {
                type: 'select',
            },
        },
        opened: {
            control: {
                type: 'boolean',
            },
            description: 'Открыт / свёрнут до иконок.',
        },
        expandOnClick: {
            control: {
                type: 'boolean',
            },
            description: 'Раскрывать свёрнутое меню по клику в любом месте сайдбара.',
        },
    },
    args: {
        size: 's',
        opened: true,
        expandOnClick: false,
    },
};

export default meta;

type Story = StoryObj<typeof NavigationRail>;

export const Default: Story = {
    args: {
        size: 's',
        mode: 'static',
    },
    render: function Render(args) {
        const [, updateArgs] = useArgs();

        return <NavigationRailDemo {...args} onOpenedChange={(opened) => updateArgs({ opened })} />;
    },
};

export const CustomContentLeft: Story = {
    render: function Render(args) {
        const [, updateArgs] = useArgs();

        return <NavigationRailWithContentLeft {...args} onOpenedChange={(opened) => updateArgs({ opened })} />;
    },
};
