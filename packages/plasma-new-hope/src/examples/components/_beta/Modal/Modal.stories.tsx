import * as React from 'react';
import type { StoryObj, Meta } from '@storybook/react-vite';
import cls from 'classnames';
import { disableProps, exampleOnly } from '@salutejs/plasma-sb-utils';

import { Modal as CoreModal } from '../../../../components/_beta/Modal';
import type { ModalRuntimeProps } from '../../../../components/_beta/Modal';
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
        closeOnOverlayClick: { control: 'boolean' },
        closeOnEsc: { control: 'boolean' },
        keepMounted: { control: 'boolean' },
        lockScroll: { control: 'boolean' },
        ...disableProps(['opened', 'children', 'onToggle', 'closeButtonProps', 'role', 'className', 'style']),
    },
    args: {
        ...closeInner.defaults,
        closeOnOverlayClick: true,
        closeOnEsc: true,
        keepMounted: false,
        lockScroll: true,
    },
};

export default meta;

export const Default: StoryObj<ModalProps> = {};

const ProblemDemo = ({ closePosition, closePlacement, closeAlign }: ModalRuntimeProps) => {
    const [opened, setOpened] = React.useState(false);

    return (
        <>
            <p>
                Эта сторя показывает пример ошибки в текущей реализации. Runtime-свойства <code>closePosition</code>,{' '}
                <code>closePlacement</code> и <code>closeAlign</code> не зависят друг от друга, поэтому в разных
                конфигурациях могут возникать некорректные сочетания их значений.
            </p>
            <Button onClick={() => setOpened(true)}>Открыть окно</Button>
            <CoreModal
                opened={opened}
                onToggle={setOpened}
                _runtimeProps={{ closePosition, closePlacement, closeAlign }}
                className={cls(
                    closeInner.styles.size[closeInner.defaults.size],
                    closeInner.styles.view[closeInner.defaults.view],
                )}
                aria-label="Пример независимых runtime-свойств"
            >
                <div style={{ display: 'grid', gap: '1rem', minHeight: '7.125rem' }}>
                    <TextField size="m" label={{ value: 'Текст' }} placeholder="Введите текст" />
                    <Button size="s" onClick={() => setOpened(false)}>
                        Готово
                    </Button>
                </div>
            </CoreModal>
        </>
    );
};

export const Problem: StoryObj<ModalRuntimeProps> = {
    name: 'problem',
    render: (args) => <ProblemDemo {...args} />,
    parameters: {
        controls: {
            include: ['closePosition', 'closePlacement', 'closeAlign'],
        },
    },
    argTypes: {
        ...exampleOnly({
            closePosition: { options: ['inner', 'outer', 'none'], control: 'select' },
            closePlacement: { options: ['before', 'after'], control: 'select' },
            closeAlign: { options: ['topAbsolute', 'top', 'center'], control: 'select' },
        } as const),
    },
    args: { ...closeInner.runtimeProps },
};
