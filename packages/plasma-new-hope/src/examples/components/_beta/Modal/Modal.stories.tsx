import * as React from 'react';
import type { StoryObj, Meta } from '@storybook/react-vite';
import { disableProps } from '@salutejs/plasma-sb-utils';

import { Button } from '../../Button/Button';
import { TextField } from '../TextField/TextField';

import { Modal } from './Modal';
import type { ModalProps } from './Modal';
import { modalConfigurations } from './Modal.config';

type StoryProps = ModalProps & {
    outerCloseAlign?: typeof modalConfigurations.closeOuter.meta.closeAlignments[number];
};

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

const meta: Meta<StoryProps> = {
    title: '_Beta/Overlay/Modal',
    component: Modal,
    render: ({ outerCloseAlign, ...args }) =>
        args.appearance === 'closeOuter' ? <BaseDemo {...args} closeAlign={outerCloseAlign} /> : <BaseDemo {...args} />,
    argTypes: {
        appearance: { options: Object.keys(modalConfigurations), control: 'select' },
        closePlacement: {
            options: modalConfigurations.closeInner.meta.closePlacements,
            control: 'select',
            if: { arg: 'appearance', neq: 'closeNone' },
        },
        closeAlign: {
            options: modalConfigurations.closeInner.meta.closeAlignments,
            control: 'select',
            if: { arg: 'appearance', eq: 'closeInner' },
        },
        outerCloseAlign: {
            name: 'closeAlign',
            options: modalConfigurations.closeOuter.meta.closeAlignments,
            control: 'select',
            if: { arg: 'appearance', eq: 'closeOuter' },
        },
        closeOnOverlayClick: { control: 'boolean' },
        closeOnEsc: { control: 'boolean' },
        ...disableProps([
            'opened',
            'children',
            'onToggle',
            'role',
            'className',
            'style',
            'size',
            'view',
            'keepMounted',
            'lockScroll',
        ]),
    },
    args: {
        appearance: modalConfigurations.closeInner.defaults.appearance,
        closePlacement: 'after',
        closeAlign: 'topAbsolute',
        outerCloseAlign: 'top',
        closeOnOverlayClick: true,
        closeOnEsc: true,
    },
};

export default meta;

export const Default: StoryObj<StoryProps> = {};
