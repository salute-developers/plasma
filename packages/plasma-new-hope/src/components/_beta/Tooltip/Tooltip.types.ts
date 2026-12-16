import type { HTMLAttributes, ReactNode, ReactElement } from 'react';

import { Placement } from '../Popover/Popover.types';

export type BasicTooltipProps = {
    /**
     * Контент всплывающего окна.
     */
    children: string;
    /**
     * Целевой элемент взаимодействия с всплывающим окном.
     */
    target: ReactElement;
    /**
     * Слот для иконки слева.
     */
    iconSlot?: ReactNode;
    /**
     * Способ скрытия/раскрытия всплывающего окна.
     * @default click
     */
    trigger?: 'click' | 'hover' | 'focus';
    /**
     * Сторона раскрытия окна относительно target-элемента.
     * @default bottom
     */
    placement?: Placement;
    /**
     * Включение хвостика у всплывающего окна.
     * @default true
     */
    hasTail?: boolean;
    /**
     * Коррекция placement, если всплывающее окно находится за пределами экрана.
     * @default false
     */
    flip?: boolean;
    /**
     * Смещение всплывающего окна при соприкосновении с границами экрана.
     * @default false
     */
    shift?: boolean;
    /**
     * Отступ всплывающего окна относительно target: число или [поперечный, основной].
     * @default 0
     */
    offset?: number | [number, number];
    /**
     * Задержка перед раскрытием, мс. (При trigger === 'hover')
     * @default 0
     */
    delayOpen?: number;
    /**
     * Задержка перед скрытием, мс. (При trigger === 'hover')
     * @default 0
     */
    delayClose?: number;
    /**
     * CSS-свойство z-index всплывающего окна.
     * Внутри OverlayProvider не применяется: порядок задаётся положением в общем контейнере.
     * @default 1000
     */
    zIndex?: number;
    /**
     * Портал для всплывающего окна.
     * Принимает id контейнера или ref.
     * Если контейнер с заданным id не найден на странице,
     * то он будет автоматически создан перед </body>.
     * Внутри OverlayProvider не применяется: используется хост провайдера.
     * @default Без использования portal всплывающее окно рендерится перед </body>.
     */
    portal?: string | React.RefObject<HTMLElement | null>;
    /**
     * Закрывать окно при прокрутке: если target-элемент сдвинулся
     * с момента открытия больше чем на closeOnScrollThreshold пикселей,
     * @default false
     */
    closeOnScroll?: boolean;
    /**
     * Порог сдвига target-элемента при прокрутке, в px,
     * после превышения которого окно закроется.
     * @default 5
     */
    closeOnScrollThreshold?: number;
};

export type TooltipProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'> & BasicTooltipProps;
