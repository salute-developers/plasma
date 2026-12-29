import type { NotificationProps } from '../Notification/Notification.types';

export type BasicToastProps = {
    /**
     * Время показа в мс, после которого вызывается `onClose`. Без значения Toast закрывается только кнопкой.
     * Пока указатель или фокус внутри сообщения, отсчёт останавливается.
     */
    duration?: number;
};

export type ToastProps = BasicToastProps & Omit<NotificationProps, 'role'>;
