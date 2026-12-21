import * as React from 'react';
import type { ComponentProps } from 'react';
import type { StoryObj, Meta } from '@storybook/react-vite';

import { Button } from '../../Button/Button';
import { OverlayProvider } from '../../../../components/_beta';
import { Modal } from '../Modal/Modal';

import { Toast } from './Toast';

type StoryProps = ComponentProps<typeof Toast>;

const meta: Meta<StoryProps> = {
    title: '_Beta/Overlay/Toast',
    component: Toast,
    argTypes: {
        duration: {
            control: {
                type: 'number',
            },
        },
    },
    args: {
        duration: 3000,
    },
};

export default meta;

const ToastDemo = ({ title, args }: { title: string; args: StoryProps }) => {
    const [opened, setOpened] = React.useState(false);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'flex-start' }}>
            <h3>{title}</h3>
            <Button onClick={() => setOpened(true)}>Show toast</Button>
            <Toast {...args} opened={opened} onClose={() => setOpened(false)}>
                При наведении или фокусе таймер останавливается
            </Toast>
        </div>
    );
};

export const Default: StoryObj<StoryProps> = {
    render: (args) => (
        <div style={{ display: 'flex', gap: '6rem', padding: '2rem' }}>
            <ToastDemo title="Standalone" args={args} />
            <OverlayProvider>
                <ToastDemo title="Managed" args={args} />
            </OverlayProvider>
        </div>
    ),
};

const ToastWithModalDemo = (args: StoryProps) => {
    const [toastOpened, setToastOpened] = React.useState(false);
    const [modalOpened, setModalOpened] = React.useState(false);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'flex-start' }}>
            <h3>Managed: открытие Modal не закрывает Toast, Escape закрывает Modal</h3>
            <Button onClick={() => setToastOpened(true)}>Show toast</Button>
            <Button onClick={() => setModalOpened(true)}>Open modal</Button>
            <Toast {...args} opened={toastOpened} onClose={() => setToastOpened(false)}>
                При наведении или фокусе таймер останавливается
            </Toast>
            <Modal opened={modalOpened} onToggle={setModalOpened} aria-label="Modal with toast">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', minWidth: '20rem' }}>
                    Modal content
                    <Button size="s" onClick={() => setModalOpened(false)}>
                        Close
                    </Button>
                </div>
            </Modal>
        </div>
    );
};

export const WithModal: StoryObj<StoryProps> = {
    args: {
        duration: undefined,
    },
    render: (args) => (
        <div style={{ padding: '2rem' }}>
            <OverlayProvider>
                <ToastWithModalDemo {...args} />
            </OverlayProvider>
        </div>
    ),
};
