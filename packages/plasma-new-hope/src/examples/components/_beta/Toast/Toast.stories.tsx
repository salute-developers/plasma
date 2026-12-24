import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { AttentionCircleFill } from '@salutejs/sdds-icons/24/AttentionCircleFill';
import { CloseCircleFill } from '@salutejs/sdds-icons/24/CloseCircleFill';
import { DoneCircleFill } from '@salutejs/sdds-icons/24/DoneCircleFill';
import { InfoCircleFill } from '@salutejs/sdds-icons/24/InfoCircleFill';
import { PlasmaOutline } from '@salutejs/sdds-icons/24/PlasmaOutline';
import { disableProps, exampleOnly } from '@salutejs/plasma-sb-utils';

import { Button } from '../../Button/Button';
import { OverlayProvider } from '../../../../components/_beta/Overlay';
import { Modal } from '../Modal/Modal';

import { toastConfigurations } from './Toast.config';
import type { ShowToastOptions } from './Toast';
import { useDemoToast } from './useDemoToast';

type StoryProps = ShowToastOptions & { children?: string; showIcon?: boolean };
type Story = StoryObj<StoryProps>;

const icons = {
    default: PlasmaOutline,
    positive: DoneCircleFill,
    warning: AttentionCircleFill,
    negative: CloseCircleFill,
    info: InfoCircleFill,
};

const ToastDemo = ({ showIcon, children = 'Изменения сохранены', ...args }: StoryProps) => {
    const { show, hide } = useDemoToast();
    const Icon = icons[args.view ?? 'default'];

    const handleShow = () => {
        show(children, { ...args, contentBefore: showIcon ? <Icon /> : args.contentBefore });
    };

    const handleShowAnother = () => {
        show('Настройки синхронизированы', {
            ...args,
            id: args.stacking ? undefined : `${args.id ?? 'toast'}-secondary`,
            view: 'info',
            contentBefore: showIcon ? <InfoCircleFill /> : args.contentBefore,
        });
    };

    return (
        <>
            <Button onClick={handleShow}>Показать Toast</Button>
            <Button onClick={handleShowAnother}>Показать ещё один Toast</Button>
            <Button onClick={hide}>Скрыть сообщения</Button>
        </>
    );
};

const meta: Meta<StoryProps> = {
    title: '_Beta/Overlay/Toast',
    argTypes: {
        ...disableProps(['contentBefore']),
        ...exampleOnly({ showIcon: { control: 'boolean' } }),
        appearance: { control: 'select', options: Object.keys(toastConfigurations) },
        size: { control: 'select', options: toastConfigurations.default.meta.sizes },
        view: { control: 'select', options: toastConfigurations.default.meta.views },
        shape: { control: 'select', options: ['default', 'pilled'] },
        position: { control: 'select', options: ['bottom', 'top'] },
        role: { control: 'select', options: ['status', 'alert'] },
        duration: { control: 'number' },
        children: { control: 'text' },
    },
    args: {
        appearance: 'default',
        size: 'm',
        view: 'positive',
        children: 'Изменения сохранены',
        duration: 4000,
        shape: 'default',
        hasClose: true,
        hasShadow: true,
        showIcon: true,
        loading: false,
        position: 'bottom',
    },
    render: (args) => (
        <OverlayProvider>
            <ToastDemo {...args} />
        </OverlayProvider>
    ),
};

export default meta;

export const Default: Story = {
    args: { stacking: false },
    argTypes: { stacking: { control: 'boolean' } },
};

const ModalDemo = ({ showIcon, children = 'Изменения сохранены', ...args }: StoryProps) => {
    const [modalOpened, setModalOpened] = useState(false);
    const { show } = useDemoToast();

    return (
        <OverlayProvider>
            <Button onClick={() => setModalOpened(true)}>Открыть Modal</Button>
            <Modal opened={modalOpened} onToggle={setModalOpened} aria-label="Modal с Toast">
                <Button onClick={() => show(children, { ...args, contentBefore: <DoneCircleFill /> })}>
                    Показать Toast
                </Button>
            </Modal>
        </OverlayProvider>
    );
};

export const WithModal: Story = { render: (args) => <ModalDemo {...args} /> };
