import type { HTMLAttributes } from 'react';

export type BasicNotificationProps = {
    /**
     * Показано ли сообщение.
     */
    opened: boolean;
    /**
     * Срочность объявления: `status` вежливо, `alert` сразу.
     * @default status
     */
    role?: 'status' | 'alert';
    /**
     * Подпись кнопки закрытия.
     * @default Закрыть
     */
    closeLabel?: string;
    /**
     * Запрос закрытия.
     */
    onClose?: () => void;
};

export type NotificationProps = BasicNotificationProps & Omit<HTMLAttributes<HTMLDivElement>, 'role'>;
