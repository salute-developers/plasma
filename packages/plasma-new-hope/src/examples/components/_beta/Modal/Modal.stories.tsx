import * as React from 'react';
import type { StoryObj, Meta } from '@storybook/react-vite';
import { disableProps } from '@salutejs/plasma-sb-utils';

import { Button } from '../../Button/Button';
import { OverlayProvider } from '../../../../components/_beta';
import { Popover } from '../Popover/Popover';

import { Modal } from './Modal';
import type { ModalProps } from './Modal';
import { modalConfigurations } from './Modal.config';

const { closeInner, closeOuter } = modalConfigurations;

type StoryProps = Omit<ModalProps, 'closeAlign'> & {
    closeAlign?: typeof closeInner.meta.closeAligns[number];
    outerCloseAlign?: typeof closeOuter.meta.closeAligns[number];
};

const StoryModal = ({ appearance, closePlacement, closeAlign, outerCloseAlign, ...props }: StoryProps) => {
    if (appearance === 'closeNone') {
        return <Modal {...props} appearance={appearance} />;
    }

    if (appearance === 'closeOuter') {
        return (
            <Modal {...props} appearance={appearance} closePlacement={closePlacement} closeAlign={outerCloseAlign} />
        );
    }

    return <Modal {...props} appearance={appearance} closePlacement={closePlacement} closeAlign={closeAlign} />;
};

const AppearanceDemo = (args: StoryProps) => {
    const [opened, setOpened] = React.useState(args.opened);

    return (
        <>
            <Button onClick={() => setOpened(true)}>Открыть окно</Button>
            <StoryModal {...args} opened={opened} onToggle={setOpened} aria-label="Изменения сохранены">
                <div style={{ display: 'grid', placeItems: 'center', minHeight: '7.125rem' }}>
                    Изменения сохранены
                    <Button size="s" onClick={() => setOpened(false)}>
                        Готово
                    </Button>
                </div>
            </StoryModal>
        </>
    );
};

const meta: Meta<StoryProps> = {
    title: '_Beta/Overlay/Modal',
    component: StoryModal,
    render: (args, { viewMode }) => <AppearanceDemo {...args} opened={viewMode === 'story'} />,
    argTypes: {
        appearance: { options: Object.keys(modalConfigurations), control: 'select' },
        size: { options: [closeInner.defaults.size], control: 'select' },
        view: { options: [closeInner.defaults.view], control: 'select' },
        closePlacement: {
            options: closeInner.meta.closePlacements,
            control: 'select',
            if: { arg: 'appearance', neq: 'closeNone' },
        },
        closeAlign: {
            options: closeInner.meta.closeAligns,
            control: 'select',
            if: { arg: 'appearance', eq: 'closeInner' },
        },
        outerCloseAlign: {
            name: 'closeAlign',
            options: closeOuter.meta.closeAligns,
            control: 'select',
            if: { arg: 'appearance', eq: 'closeOuter' },
        },
        closeOnOverlayClick: { control: 'boolean' },
        closeOnEsc: { control: 'boolean' },
        keepMounted: { control: 'boolean' },
        closeButtonProps: { control: 'object', if: { arg: 'appearance', neq: 'closeNone' } },
        role: { options: ['dialog', 'alertdialog'], control: 'select' },
        lockScroll: { control: 'boolean' },
        className: { control: 'text' },
        style: { control: 'object' },
        ...disableProps(['opened', 'children', 'onToggle']),
    },
    args: {
        ...closeInner.defaults,
        outerCloseAlign: closeOuter.defaults.closeAlign,
        closeOnOverlayClick: true,
        closeOnEsc: true,
        keepMounted: false,
        lockScroll: true,
    },
};

export default meta;

export const CloseInner: StoryObj<StoryProps> = {};

export const CloseOuter: StoryObj<StoryProps> = {
    args: { appearance: 'closeOuter' },
};

export const CloseNone: StoryObj<StoryProps> = {
    args: { appearance: 'closeNone' },
};

const ModalDemo = ({ title, args }: { title: string; args: StoryProps }) => {
    const [opened, setOpened] = React.useState(false);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'flex-start' }}>
            <h3>{title}</h3>
            <Button onClick={() => setOpened(true)}>Open modal</Button>
            <StoryModal {...args} opened={opened} onToggle={setOpened} aria-label={title}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {args.children ?? 'Modal content'}
                    <Button size="s" onClick={() => setOpened(false)}>
                        Close
                    </Button>
                </div>
            </StoryModal>
        </div>
    );
};

const nestedContent = (
    <>
        Modal content
        <Popover target={<Button size="s">Popover</Button>}>
            <div style={{ padding: '1rem' }}>Popover inside modal</div>
        </Popover>
    </>
);

export const KeepMounted: StoryObj<StoryProps> = {
    args: { keepMounted: true, closeButtonProps: { 'aria-label': 'Закрыть черновик' } },
    render: (args) => (
        <ModalDemo
            title="Введите текст, закройте окно и откройте его снова"
            args={{ ...args, children: <input aria-label="Черновик" placeholder="Текст черновика" /> }}
        />
    ),
};

export const Default: StoryObj<StoryProps> = {
    render: (args) => (
        <div style={{ display: 'flex', gap: '6rem', padding: '2rem' }}>
            <ModalDemo title="Standalone" args={{ ...args, children: nestedContent }} />
            <OverlayProvider>
                <ModalDemo
                    title="Managed: Escape и клик снаружи сначала закрывают Popover, затем Modal"
                    args={{ ...args, children: nestedContent }}
                />
            </OverlayProvider>
        </div>
    ),
};

const BackgroundPopoverDemo = ({ title, args }: { title: string; args: StoryProps }) => {
    const [opened, setOpened] = React.useState(false);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'flex-start' }}>
            <h3>{title}</h3>
            <Button onClick={() => setOpened(true)}>Open modal</Button>
            <Popover outsideClick={false} target={<Button size="s">Open popover</Button>}>
                <div style={{ padding: '1rem' }}>Background popover</div>
            </Popover>
            <StoryModal {...args} opened={opened} onToggle={setOpened} aria-label={title}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    Modal content
                    <Button size="s" onClick={() => setOpened(false)}>
                        Close
                    </Button>
                </div>
            </StoryModal>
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
