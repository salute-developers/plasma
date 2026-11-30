import * as React from 'react';
import type { ComponentProps } from 'react';
import type { StoryObj, Meta } from '@storybook/react-vite';
import { IconPlasma } from '@salutejs/plasma-icons';

import { Button } from '../../Button';

import { Tooltip } from './Tooltip';

type StoryProps = ComponentProps<typeof Tooltip> & {
    hasIcon?: boolean;
};

const placements = [
    'top',
    'top-start',
    'top-end',
    'right',
    'right-start',
    'right-end',
    'bottom',
    'bottom-start',
    'bottom-end',
    'left',
    'left-start',
    'left-end',
];
const trigger = ['click', 'hover', 'focus'];

const views = ['default', 'secondary'];
const sizes = ['s'];

const meta: Meta<StoryProps> = {
    title: '_Beta/Overlay/Tooltip',
    component: Tooltip,
    argTypes: {
        placement: {
            options: placements,
            control: {
                type: 'select',
            },
        },
        trigger: {
            options: trigger,
            control: {
                type: 'select',
            },
        },
        hasTail: {
            control: {
                type: 'boolean',
            },
        },
        flip: {
            control: {
                type: 'boolean',
            },
        },
        shift: {
            control: {
                type: 'boolean',
            },
        },
        offset: {
            control: {
                type: 'number',
            },
        },
        delayOpen: {
            control: {
                type: 'number',
            },
        },
        delayClose: {
            control: {
                type: 'number',
            },
        },
        view: {
            options: views,
            control: {
                type: 'select',
            },
        },
        size: {
            options: sizes,
            control: {
                type: 'select',
            },
        },
        hasIcon: {
            control: {
                type: 'boolean',
            },
        },
        closeOnScroll: {
            control: {
                type: 'boolean',
            },
        },
        closeOnScrollThreshold: {
            control: {
                type: 'number',
            },
        },
    },
    args: {
        placement: 'bottom',
        trigger: 'click',
        hasTail: true,
        flip: false,
        shift: false,
        offset: 0,
        delayOpen: 0,
        delayClose: 0,
        view: 'default',
        size: 's',
        hasIcon: false,
        closeOnScroll: false,
        closeOnScrollThreshold: 5,
    },
};

export default meta;

const StoryDefault = ({ hasIcon, ...tooltipProps }: StoryProps) => {
    React.useEffect(() => {
        window.scrollTo(
            (document.documentElement.scrollWidth - window.innerWidth) / 2,
            (document.documentElement.scrollHeight - window.innerHeight) / 2,
        );
    }, []);

    return (
        <div
            style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '400vw',
                height: '400vh',
            }}
        >
            <Tooltip
                {...tooltipProps}
                iconSlot={hasIcon ? <IconPlasma size="xs" color="inherit" /> : undefined}
                target={<Button>Target</Button>}
            >
                Контент выпадающего окна
            </Tooltip>
        </div>
    );
};

export const Default: StoryObj<StoryProps> = {
    render: (args: StoryProps) => <StoryDefault {...args} />,
};
