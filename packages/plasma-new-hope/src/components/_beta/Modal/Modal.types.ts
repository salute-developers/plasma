import type { HTMLAttributes, RefObject } from 'react';

import type { OverlayCloseRequestHandler } from '../Overlay';

export type ModalRuntimeProps = {
    /**
     * Положение кнопки закрытия относительно окна. Значение none скрывает кнопку.
     * @internal
     * @default inner
     */
    closePosition?: 'inner' | 'outer' | 'none';
};

export type BasicModalProps = {
    /**
     * Управление видимостью модального окна.
     */
    opened: boolean;
    /**
     * Событие открытия/закрытия модального окна.
     */
    onToggle?: (isOpen: boolean) => void;
    /**
     * Вызывается перед закрытием окна и получает причину. Верните `false`, чтобы оставить
     * окно открытым при клике по подложке (`outside`), нажатии кнопки закрытия (`action`)
     * или нажатии Escape (`escape`).
     * При `owner-unmount` и `replace` возврат `false` не отменяет закрытие.
     */
    onCloseRequest?: OverlayCloseRequestHandler;
    /**
     * Закрывать окно по клику на подложку.
     * @default true
     */
    closeOnOverlayClick?: boolean;
    /**
     * Закрывать окно по Escape.
     * @default true
     */
    closeOnEsc?: boolean;
    /**
     * Разместить кнопку закрытия до или после содержимого окна.
     * @default after
     */
    closePlacement?: 'before' | 'after';
    /**
     * Выравнивание кнопки закрытия. В режиме topAbsolute кнопка располагается поверх содержимого.
     * По умолчанию — top для внешней кнопки и topAbsolute для внутренней.
     */
    closeAlign?: 'topAbsolute' | 'top' | 'center';
    /**
     * Сохранять содержимое закрытого окна в DOM, например чтобы запомнить введённые значения формы.
     * @default false
     */
    keepMounted?: boolean;
    /**
     * Блокировать прокрутку страницы, пока окно открыто.
     * @default true
     */
    lockScroll?: boolean;
    /**
     * Элемент, который получает фокус при открытии.
     * По умолчанию — первый доступный элемент окна, а если его нет — само окно.
     */
    initialFocusRef?: RefObject<HTMLElement | null>;
    /**
     * Элемент, который получает фокус после закрытия модального окна.
     * По умолчанию — элемент, который был активен перед открытием.
     */
    focusAfterRef?: RefObject<HTMLElement | null>;
    /**
     * Портал для модального окна.
     * Принимает id контейнера или ref.
     * Внутри OverlayProvider не применяется: используется хост провайдера.
     * @default Без использования portal окно рендерится перед </body>.
     */
    portal?: string | RefObject<HTMLElement | null>;
    /**
     * CSS-свойство z-index подложки.
     * Внутри OverlayProvider не применяется: порядок задаётся положением в общем контейнере.
     * @default 1000
     */
    zIndex?: number;
    /**
     * Канал поведения от конфигурации компонента.
     * @internal
     */
    _runtimeProps?: ModalRuntimeProps;
};

export type ModalProps = BasicModalProps & Omit<HTMLAttributes<HTMLDivElement>, 'onToggle'>;
