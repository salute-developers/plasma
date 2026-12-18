import * as React from 'react';
import type { ComponentProps } from 'react';
import type { StoryObj, Meta } from '@storybook/react-vite';

import { Button } from '../../Button/Button';
import { OverlayProvider } from '../../../../components/_beta';
import { Popover } from '../Popover/Popover';

import { Modal } from './Modal';

type StoryProps = ComponentProps<typeof Modal>;

const meta: Meta<StoryProps> = {
    title: '_Beta/Overlay/Modal',
    component: Modal,
    argTypes: {
        closeOnOverlayClick: {
            control: {
                type: 'boolean',
            },
        },
        closeOnEsc: {
            control: {
                type: 'boolean',
            },
        },
    },
    args: {
        closeOnOverlayClick: true,
        closeOnEsc: true,
    },
};

export default meta;

const ModalDemo = ({ title, args }: { title: string; args: StoryProps }) => {
    const [opened, setOpened] = React.useState(false);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'flex-start' }}>
            <h3>{title}</h3>
            <Button onClick={() => setOpened(true)}>Open modal</Button>
            <Modal {...args} opened={opened} onToggle={setOpened} aria-label={title}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', minWidth: '20rem' }}>
                    {args.children ?? 'Modal content'}
                    <Button size="s" onClick={() => setOpened(false)}>
                        Close
                    </Button>
                </div>
            </Modal>
        </div>
    );
};

export const Default: StoryObj<StoryProps> = {
    render: (args) => (
        <div style={{ padding: '2rem' }}>
            <ModalDemo title="Standalone" args={args} />
        </div>
    ),
};

export const Modes: StoryObj<StoryProps> = {
    render: (args) => (
        <div style={{ display: 'flex', gap: '6rem', padding: '2rem' }}>
            <ModalDemo title="Standalone" args={args} />
            <OverlayProvider>
                <ModalDemo title="Managed" args={args} />
            </OverlayProvider>
        </div>
    ),
};

const nestedContent = (
    <>
        Modal content
        <Popover outsideClick={false} target={<Button size="s">Popover</Button>}>
            <div style={{ padding: '1rem' }}>Popover inside modal</div>
        </Popover>
    </>
);

export const Nested: StoryObj<StoryProps> = {
    render: (args) => (
        <div style={{ display: 'flex', gap: '6rem', padding: '2rem' }}>
            <ModalDemo title="Standalone" args={{ ...args, children: nestedContent }} />
            <OverlayProvider>
                <ModalDemo
                    title="Managed: Escape сначала закрывает Popover, затем Modal"
                    args={{ ...args, children: nestedContent }}
                />
            </OverlayProvider>
        </div>
    ),
};

const InitialFocusDemo = (args: StoryProps) => {
    const [opened, setOpened] = React.useState(false);
    const inputRef = React.useRef<HTMLInputElement>(null);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'flex-start' }}>
            <Button onClick={() => setOpened(true)}>Open modal</Button>
            <Modal {...args} opened={opened} onToggle={setOpened} initialFocusRef={inputRef} aria-label="Initial focus">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', minWidth: '20rem' }}>
                    <Button size="s">First button</Button>
                    <input ref={inputRef} placeholder="Initial focus" />
                    <Button size="s" onClick={() => setOpened(false)}>
                        Close
                    </Button>
                </div>
            </Modal>
        </div>
    );
};

export const InitialFocus: StoryObj<StoryProps> = {
    render: (args) => (
        <div style={{ padding: '2rem' }}>
            <InitialFocusDemo {...args} />
        </div>
    ),
};

const BackgroundPopoverDemo = ({ title, args }: { title: string; args: StoryProps }) => {
    const [opened, setOpened] = React.useState(false);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'flex-start' }}>
            <h3>{title}</h3>
            <Popover outsideClick={false} target={<Button size="s">Open popover</Button>}>
                <div style={{ padding: '1rem' }}>Background popover</div>
            </Popover>
            <Button onClick={() => setOpened(true)}>Open modal</Button>
            <Modal {...args} opened={opened} onToggle={setOpened} aria-label={title}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', minWidth: '20rem' }}>
                    Modal content
                    <Button size="s" onClick={() => setOpened(false)}>
                        Close
                    </Button>
                </div>
            </Modal>
        </div>
    );
};

export const BackgroundLayers: StoryObj<StoryProps> = {
    render: (args) => (
        <div style={{ display: 'flex', gap: '6rem', padding: '2rem' }}>
            <BackgroundPopoverDemo title="Standalone: Popover остаётся" args={args} />
            <OverlayProvider>
                <BackgroundPopoverDemo title="Managed: открытие Modal закрывает Popover" args={args} />
            </OverlayProvider>
        </div>
    ),
};
