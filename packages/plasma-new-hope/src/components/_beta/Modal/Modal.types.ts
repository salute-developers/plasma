import type { HTMLAttributes, ReactNode, RefObject } from 'react';

import type { OverlayCloseRequestHandler } from '../Overlay';

export type BasicModalProps = {
    /**
     * Управление видимостью модального окна.
     */
    opened: boolean;
    /**
     * Содержимое модального окна.
     */
    children?: ReactNode;
    /**
     * Закрывать окно по клику на подложку.
     * @default true
     */
    closeOnOverlayClick?: boolean;
    /**
     * Закрывать окно по Escape.
     * При `false` окно остаётся открытым. Внутри OverlayProvider модалка всё равно
     * забирает Escape и не отдаёт его родителю или фону.
     * @default true
     */
    closeOnEsc?: boolean;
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
     * Доступное имя диалога. Попадает на элемент с `role="dialog"`.
     * Если есть видимый заголовок, лучше `aria-labelledby`.
     */
    'aria-label'?: string;
    /**
     * Id видимого заголовка, который даёт диалогу доступное имя.
     */
    'aria-labelledby'?: string;
    /**
     * Id элемента с кратким описанием диалога.
     */
    'aria-describedby'?: string;
    /**
     * Событие открытия/закрытия модального окна.
     */
    onToggle?: (isOpen: boolean) => void;
    /**
     * Запрос закрытия с причиной.
     * Вернуть `false`, чтобы отклонить (только `escape` / `outside` / `action`).
     * Escape учитывается только внутри OverlayProvider; клик по подложке — в обоих режимах.
     * При `closeOnEsc={false}` окно не закрывается, и этот колбэк не получает `escape`.
     * Внутри OverlayProvider модалка всё равно забирает Escape и не отдаёт его ниже.
     */
    onCloseRequest?: OverlayCloseRequestHandler;
    /**
     * CSS-свойство z-index подложки.
     * Внутри OverlayProvider не применяется: порядок задаётся положением в общем контейнере.
     * @default 1000
     */
    zIndex?: number;
    /**
     * Портал для модального окна.
     * Принимает id контейнера или ref.
     * Внутри OverlayProvider не применяется: используется хост провайдера.
     * @default Без использования portal окно рендерится перед </body>.
     */
    portal?: string | RefObject<HTMLElement | null>;
};

export type ModalProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'> & BasicModalProps;
