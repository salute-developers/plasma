import React, { useCallback, useLayoutEffect, useRef } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconBell, IconInfo } from '@salutejs/plasma-icons';
import { disableProps, exampleOnly } from '@salutejs/plasma-sb-utils';
import { OverlayProvider } from '@salutejs/plasma-new-hope/beta';

import { Button } from '../../Button';

import { toastConfigurations } from './Toast.config';

import { hideToast, showToast } from '.';
import type { ShowToastOptions } from '.';

type StoryProps = ShowToastOptions & { text: string; showIcon: boolean };

const ToastDemo = ({ text, showIcon, ...options }: StoryProps) => {
    const ids = useRef(new Set<string>());

    const clear = useCallback(() => {
        ids.current.forEach(hideToast);
        ids.current.clear();
    }, []);

    useLayoutEffect(() => clear, [clear]);

    const show = () => {
        ids.current.add(
            showToast(text, {
                ...options,
                contentBefore: showIcon ? <IconBell size="s" color="inherit" /> : undefined,
            }),
        );
    };

    const showAnother = () => {
        ids.current.add(
            showToast('Настройки синхронизированы', {
                ...options,
                id: options.stacking ? undefined : 'toast-secondary',
                view: 'info',
                contentBefore: showIcon ? <IconInfo size="s" color="inherit" /> : undefined,
            }),
        );
    };

    return (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            <Button onClick={show}>Показать Toast</Button>
            <Button onClick={showAnother}>Показать ещё один Toast</Button>
            <Button onClick={clear}>Скрыть сообщения</Button>
        </div>
    );
};

const { defaults, meta: configuration } = toastConfigurations.default;

const meta: Meta<StoryProps> = {
    title: '_Beta/Overlay/Toast',
    argTypes: {
        ...disableProps(['contentBefore', 'id']),
        ...exampleOnly({ showIcon: { control: 'boolean' } }),
        appearance: { control: 'select', options: Object.keys(toastConfigurations) },
        size: { control: 'select', options: configuration.sizes },
        view: { control: 'select', options: configuration.views },
        shape: { control: 'select', options: ['default', 'pilled'] },
        position: { control: 'select', options: ['bottom', 'top'] },
        duration: { control: 'number' },
        stacking: { control: 'boolean' },
        loading: { control: 'boolean' },
        text: { control: 'text' },
    },
    args: {
        ...defaults,
        text: 'Изменения сохранены',
        duration: 4000,
        shape: 'default',
        hasClose: true,
        hasShadow: true,
        showIcon: true,
        loading: false,
        stacking: false,
        position: 'bottom',
    },
    render: (args) => (
        <OverlayProvider>
            <ToastDemo {...args} />
        </OverlayProvider>
    ),
};

export default meta;

export const Default: StoryObj<StoryProps> = {};
