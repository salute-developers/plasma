import React, { useLayoutEffect, useRef } from 'react';
import type { StoryObj, Meta } from '@storybook/react-vite';
import { PlasmaOutline } from '@salutejs/sdds-icons/24/PlasmaOutline';
import { disableProps, exampleOnly } from '@salutejs/plasma-sb-utils';

import { Button } from '../../Button/Button';
import { OverlayProvider } from '../../../../components/_beta/Overlay';

import { hideNotification, showNotification } from './Notification';
import type { ShowNotificationOptions } from './Notification';
import { notificationConfigurations } from './Notification.config';

type StoryProps = ShowNotificationOptions & {
    title: string;
    media: 'icon' | 'image' | 'none';
    hasActions: boolean;
};

const actionSizes = { xl: 'l', l: 'm', m: 's', s: 'xs', xs: 'xxs' } as const;

const NotificationDemo = ({ title, media, hasActions, ...args }: StoryProps) => {
    const ids = useRef(new Set<string>());
    const hideAll = () => {
        ids.current.forEach(hideNotification);
        ids.current.clear();
    };

    useLayoutEffect(() => hideAll, []);

    const show = (message: string) => {
        let id: string;
        const size = actionSizes[args.size ?? 'm'];
        const close = () => hideNotification(id);
        id = showNotification(message, {
            ...args,
            contentBefore: media === 'icon' ? <PlasmaOutline /> : undefined,
            image: media === 'image' ? <img src="./images/320_320_9.jpg" alt="" /> : undefined,
            actions: hasActions ? (
                <>
                    <Button size={size} onClick={close}>
                        Открыть
                    </Button>
                    <Button size={size} view="secondary" onClick={close}>
                        Позже
                    </Button>
                </>
            ) : undefined,
        });
        ids.current.add(id);
    };

    return (
        <div
            style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '0.5rem',
                minHeight: 'calc(100vh - 2rem)',
                alignContent: 'center',
                justifyContent: 'center',
            }}
        >
            <Button onClick={() => show(title)}>Показать Notification</Button>
            <Button view="secondary" onClick={() => show('Обновление готово')}>
                Показать ещё одно
            </Button>
            <Button view="clear" onClick={hideAll}>
                Скрыть уведомления
            </Button>
        </div>
    );
};

const meta: Meta<StoryProps> = {
    title: '_Beta/Overlay/Notification',
    argTypes: {
        ...disableProps(['image', 'contentBefore', 'actions']),
        ...exampleOnly({
            media: { control: 'select', options: ['icon', 'image', 'none'] },
            hasActions: {
                control: 'boolean',
                description: 'Уведомление с кнопками действий остаётся открытым до явного закрытия.',
            },
        }),
        title: { control: 'text' },
        description: { control: 'text' },
        appearance: { control: 'select', options: Object.keys(notificationConfigurations) },
        size: { control: 'select', options: notificationConfigurations.vertical.meta.sizes },
        width: {
            control: 'text',
            description: 'Ширина карточки, например 24rem или 50%. Пустое значение использует ширину из конфигурации.',
        },
        view: { control: 'select', options: notificationConfigurations.vertical.meta.views },
        contentOrientation: {
            control: 'select',
            options: ['horizontal', 'vertical'],
            description: 'В горизонтальной карточке меняет положение описания, в вертикальной — положение иконки.',
        },
        position: {
            control: 'select',
            options: ['top-left', 'top', 'top-right', 'bottom-left', 'bottom', 'bottom-right'],
        },
        role: { control: 'select', options: ['status', 'alert'] },
        duration: {
            control: { type: 'number', min: 0 },
            if: { arg: 'hasActions', eq: false },
            description: 'Время показа в миллисекундах. Применяется при следующем показе уведомления.',
        },
        stacking: { control: 'boolean' },
        hasClose: { control: 'boolean' },
        hasShadow: { control: 'boolean' },
    },
    args: {
        title: 'Файл загружен',
        description: 'Отчёт доступен',
        appearance: 'vertical',
        contentOrientation: 'horizontal',
        position: 'bottom-right',
        size: 'm',
        view: 'default',
        media: 'icon',
        hasActions: true,
        duration: 4000,
        stacking: true,
        hasClose: true,
        hasShadow: true,
    },
};

export default meta;

export const Default: StoryObj<StoryProps> = {
    render: (args) => (
        <OverlayProvider>
            <NotificationDemo {...args} />
        </OverlayProvider>
    ),
};
