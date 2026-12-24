import * as React from 'react';
import type { StoryObj, Meta } from '@storybook/react-vite';
import { disableProps } from '@salutejs/plasma-sb-utils';

import { Button } from '../../Button/Button';
import { TextField } from '../TextField/TextField';

import { Modal } from './Modal';
import type { ModalProps } from './Modal';
import { modalConfigurations } from './Modal.config';

const { closeInner } = modalConfigurations;

const BaseDemo = (args: ModalProps) => {
    const [opened, setOpened] = React.useState(false);

    return (
        <>
            <Button onClick={() => setOpened(true)}>Открыть окно</Button>
            <Modal {...args} opened={opened} onToggle={setOpened} aria-label="Редактирование">
                <div style={{ display: 'grid', gap: '1rem', minHeight: '7.125rem' }}>
                    <TextField size="m" label={{ value: 'Текст' }} placeholder="Введите текст" />
                    <Button size="s" onClick={() => setOpened(false)}>
                        Готово
                    </Button>
                </div>
            </Modal>
        </>
    );
};

const meta: Meta<ModalProps> = {
    title: '_Beta/Overlay/Modal',
    component: Modal,
    render: (args) => <BaseDemo {...args} />,
    argTypes: {
        appearance: { options: Object.keys(modalConfigurations), control: 'select' },
        size: { options: [closeInner.defaults.size], control: 'select' },
        view: { options: [closeInner.defaults.view], control: 'select' },
        closePlacement: { options: ['before', 'after'], control: 'select' },
        closeAlign: { options: ['topAbsolute', 'top', 'center'], control: 'select' },
        closeOnOverlayClick: { control: 'boolean' },
        closeOnEsc: { control: 'boolean' },
        keepMounted: { control: 'boolean' },
        lockScroll: { control: 'boolean' },
        ...disableProps(['opened', 'children', 'onToggle', 'role', 'className', 'style']),
    },
    args: {
        ...closeInner.defaults,
        closePlacement: 'after',
        closeAlign: 'topAbsolute',
        closeOnOverlayClick: true,
        closeOnEsc: true,
        keepMounted: false,
        lockScroll: true,
    },
};

export default meta;

export const Default: StoryObj<ModalProps> = {};
