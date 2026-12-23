import type { ReactNode } from 'react';

/**
 * Элемент меню в секции NavigationRail.
 */
export type MenuItem = {
    /**
     * Текст элемента меню.
     */
    label: string;
    /**
     * Action при клике на элемент меню.
     */
    onClick?: (event: React.MouseEvent<HTMLDivElement>) => void;
    /**
     * Если указан, то элемент меню становится ссылкой.
     */
    href?: string;
    /**
     * Если указана ссылка в href, target будет использоваться для открытия ссылки.
     */
    target?: '_blank' | '_self' | '_parent' | '_top';
    /**
     * Элемент меню неактивен.
     * @default false
     */
    disabled?: boolean;
    /**
     * Элемент меню выбран.
     * @default false
     */
    selected?: boolean;
    /**
     * Счетчик у элемента меню.
     */
    counter?: number;
    /**
     * Флаг для отображения индикатора у элемента меню.
     */
    hasIndicator?: boolean;
    /**
     * Расположение счетчика или индикатора.
     * - none: не показывать
     * - absolute: у иконки
     * - end: справа
     * @default 'absolute'
     */
    extraPlacement?: 'none' | 'absolute' | 'end';
    /**
     * Иконка элемента меню.
     */
    icon?: ReactNode;
    /**
     * Кастомный контент слева у элемента меню.
     */
    contentLeft?: ReactNode;
};

/**
 * Секция меню в NavigationRail.
 */
type SectionItem = {
    /**
     * Список элементов в секции.
     */
    items: MenuItem[];
    /**
     * Заголовок секции. При его отсутствии появится разделитель.
     */
    label?: ReactNode;
    /**
     * Флаг для отображения разделителя в начале секции.
     * Используется только для секций без заголовка (label).
     * @default false
     */
    hasDivider?: boolean;
};

export type NavigationRailProps = {
    /**
     * Список секций меню.
     */
    sections: SectionItem[];
    /**
     * Режим отображения NavigationRail.
     * - static: статичный контент справа; поддерживает свёрнутое состояние (`opened={false}`).
     * - drawer: открывается поверх контента. Контент справа доступен для взаимодействия, нет затемнения.
     * - overlay: открывается поверх контента. Контент справа не доступен для взаимодействия, есть затемнение.
     * @default static
     */
    mode?: 'static' | 'drawer' | 'overlay';
    /**
     * Флаг для открытия/закрытия NavigationRail.
     * В свёрнутом состоянии (`false`) отображаются только иконки.
     * Если не указан, то NavigationRail открыт.
     * @default true
     */
    opened?: boolean;
    /**
     * Callback, срабатывающий при закрытии меню. Только при mode="overlay".
     */
    onHide?: () => void;
    /**
     * Раскрывать свёрнутое меню по клику в любом месте сайдбара.
     * @default false
     */
    expandOnClick?: boolean;
    /**
     * Callback раскрытия свёрнутого меню. Вызывается при клике по сайдбару,
     * если `expandOnClick` и `opened={false}`.
     */
    onOpen?: () => void;
    /**
     * Ячейка для контента в начале меню.
     */
    header?: ReactNode;
    /**
     * Ячейка для контента в конце меню.
     */
    footer?: ReactNode;
    /**
     * Размер элемента меню.
     */
    size?: string;
    /**
     * Вид компонента.
     */
    view?: string;
    /**
     * Контент внутри NavigationRail.
     */
    children?: ReactNode;
};
