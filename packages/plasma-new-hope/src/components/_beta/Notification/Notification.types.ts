import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';

export type NotificationPosition = 'top-left' | 'top' | 'top-right' | 'bottom-left' | 'bottom' | 'bottom-right';
export type NotificationLayout = 'horizontal' | 'vertical';
export type NotificationContentOrientation = 'horizontal' | 'vertical';

export type BasicNotificationProps = {
    /** Компоновка карточки и её действий. @default vertical */
    layout?: NotificationLayout;
    /** В горизонтальной карточке управляет расположением описания. В вертикальной — расположением иконки. */
    contentOrientation?: NotificationContentOrientation;
    /** Детали события. */
    description?: ReactNode;
    /** Иконка перед текстом. */
    contentBefore?: ReactNode;
    /** Изображение в медиа-слоте. Заменяет contentBefore. */
    image?: ReactNode;
    /** Кнопки действий. Закрытие после действия задаётся приложением. */
    actions?: ReactNode;
    /** Положение карточки. @default bottom-right */
    position?: NotificationPosition;
    /** Ширина карточки. Число задаёт пиксели, строка — значение CSS. */
    width?: CSSProperties['width'];
    /**
     * CSS-класс конфигурации стека.
     * @internal
     */
    stackClassName?: string;
    /** Роль области объявления. @default status */
    role?: 'status' | 'alert';
    /** Показывать встроенную кнопку закрытия. @default true */
    hasClose?: boolean;
    /** Показывать тень карточки. @default true */
    hasShadow?: boolean;
    /** Вызывается при закрытии кнопкой или по истечении таймера. */
    onClose?: () => void;
    /** Время показа без действий, в мс. По умолчанию карточка остаётся открытой. */
    duration?: number;
};

export type NotificationProps = BasicNotificationProps &
    Omit<HTMLAttributes<HTMLDivElement>, 'role' | 'onClose' | 'children'>;

export type ShowNotificationOptions = NotificationProps & {
    /** Идентификатор для обновления или скрытия карточки. */
    id?: string;
    /** Создавать отдельные уведомления без явного id. @default true */
    stacking?: boolean;
};

export type ShowNotificationProps = (title: string, options?: ShowNotificationOptions) => string;
