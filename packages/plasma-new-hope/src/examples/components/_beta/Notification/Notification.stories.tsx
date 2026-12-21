import * as React from 'react';
import type { ComponentProps } from 'react';
import type { StoryObj, Meta } from '@storybook/react-vite';

import { Button } from '../../Button/Button';
import { OverlayProvider } from '../../../../components/_beta';

import { Notification } from './Notification';

type StoryProps = ComponentProps<typeof Notification>;

const meta: Meta<StoryProps> = {
    title: '_Beta/Overlay/Notification',
    component: Notification,
    argTypes: {
        role: {
            options: ['status', 'alert'],
            control: {
                type: 'select',
            },
        },
    },
    args: {
        role: 'status',
    },
};

export default meta;

const NotificationDemo = ({ title, args }: { title: string; args: StoryProps }) => {
    const [opened, setOpened] = React.useState(false);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'flex-start' }}>
            <h3>{title}</h3>
            <Button onClick={() => setOpened(true)}>Show notification</Button>
            <Notification {...args} opened={opened} onClose={() => setOpened(false)}>
                Connection lost
            </Notification>
        </div>
    );
};

export const Default: StoryObj<StoryProps> = {
    render: (args) => (
        <div style={{ display: 'flex', gap: '6rem', padding: '2rem' }}>
            <NotificationDemo title="Standalone" args={args} />
            <OverlayProvider>
                <NotificationDemo title="Managed" args={args} />
            </OverlayProvider>
        </div>
    ),
};
