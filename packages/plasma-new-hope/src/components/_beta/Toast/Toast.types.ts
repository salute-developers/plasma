import type { HTMLAttributes, ReactNode } from 'react';

export type ToastPosition = 'top' | 'bottom';
export type ToastShape = 'default' | 'pilled';

export type BasicToastProps = {
    /**
     * Время до вызова `onClose` в мс. Без значения автоматическое закрытие отключено.
     * Отсчёт приостанавливается при загрузке, наведении и фокусе внутри сообщения.
     */
    duration?: number;
    /** Запрос закрытия сообщения. */
    onClose?: () => void;
    /** Положение у верхнего или нижнего края окна. @default bottom */
    position?: ToastPosition;
    /** Роль области объявления текста. @default status */
    role?: 'status' | 'alert';
    /** Показывать кнопку закрытия. @default true */
    hasClose?: boolean;
    /** Доступное имя кнопки закрытия. @default Закрыть */
    closeLabel?: string;
    /** Показывать тень. @default true */
    hasShadow?: boolean;
    /** Форма контейнера. @default default */
    shape?: ToastShape;
    /** Декоративный контент перед сообщением, например иконка статуса. */
    contentBefore?: ReactNode;
    /** Заменить контент перед сообщением индикатором загрузки. @default false */
    loading?: boolean;
};

export type ToastProps = BasicToastProps & Omit<HTMLAttributes<HTMLDivElement>, 'role' | 'onClose' | 'children'>;

export type ShowToastOptions = ToastProps & {
    /** Идентификатор тоста для последующего закрытия или обновления. */
    id?: string;
    /** Показывать несколько тостов одновременно. @default false */
    stacking?: boolean;
};

export type ShowToastProps = (text: string, options?: ShowToastOptions) => string;
