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
     * Блокировать прокрутку страницы, пока окно открыто.
     * @default true
     */
    lockScroll?: boolean;
    /**
     * Событие открытия/закрытия модального окна.
     */
    onToggle?: (isOpen: boolean) => void;
    /**
     * Запрос закрытия с причиной.
     * Вернуть `false`, чтобы отклонить (только `escape` / `outside` / `action`).
     * Escape учитывается только внутри OverlayProvider; клик по подложке — в обоих режимах.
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
