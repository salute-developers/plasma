import type { ButtonHTMLAttributes, HTMLAttributes, RefObject } from 'react';

import type { OverlayCloseRequestHandler } from '../Overlay';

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
     * Атрибуты встроенной кнопки закрытия.
     */
    closeButtonProps?: Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'dangerouslySetInnerHTML' | 'type'>;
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
};

type ModalAppearanceProps =
    | {
          appearance?: 'closeInner';
          closePlacement?: 'before' | 'after';
          /** В режиме topAbsolute кнопка накладывается на содержимое. */
          closeAlign?: 'topAbsolute' | 'top' | 'center';
      }
    | {
          appearance: 'closeOuter';
          closePlacement?: 'before' | 'after';
          closeAlign?: 'top' | 'center';
      }
    | {
          appearance: 'closeNone';
          closePlacement?: never;
          closeAlign?: never;
      };

export type ModalProps = BasicModalProps & ModalAppearanceProps & HTMLAttributes<HTMLDivElement>;
