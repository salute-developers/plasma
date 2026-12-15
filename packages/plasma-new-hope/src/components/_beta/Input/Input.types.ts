import type { ComponentPropsWithRef, CSSProperties, InputHTMLAttributes, ReactNode, Ref } from 'react';

export type InputChip = {
    /** Значение чипа, передаваемое в onRemove. */
    value: string;
    /** Отображаемая подпись чипа. */
    label: string;
};

export type InputRenderProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> & {
    ref: Ref<HTMLInputElement>;
};

export type InputChipRenderState = {
    /** Чип находится в состоянии keyboard focus-visible. */
    focusVisible: boolean;
};

/**
 * Внутренний компонент поля ввода.
 */
export type InputProps = Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'size' | 'children' | 'dangerouslySetInnerHTML'
> & {
    /**
     * Ссылка на нативный элемент ввода.
     */
    ref?: Ref<HTMLInputElement>;
    /**
     * Атрибуты и ref внешнего контейнера.
     */
    rootProps?: Omit<ComponentPropsWithRef<'div'>, 'children' | 'dangerouslySetInnerHTML'>;
    /**
     * Кастомное поле ввода.
     */
    renderInput?: (props: InputRenderProps) => ReactNode;
    /**
     * Компонент доступен только для чтения.
     */
    readOnly?: boolean;
    /**
     * Компонент неактивен.
     */
    disabled?: boolean;
    /**
     * Метка-подпись к элементу справа.
     */
    titleCaption?: ReactNode;
    /**
     * Вспомогательный текст снизу слева для поля ввода.
     */
    caption?: ReactNode;
    /**
     * Вспомогательный текст снизу справа для поля ввода.
     */
    counter?: ReactNode;
    /**
     * Слот для контента слева.
     */
    contentBefore?: ReactNode;
    /**
     * Слот для контента справа.
     */
    contentAfter?: ReactNode;
    /**
     * Слот для вспомогательного текста слева.
     */
    textBefore?: string;
    /**
     * Слот для вспомогательного текста справа.
     */
    textAfter?: string;
    /**
     * Скрывать плейсхолдер, пока в поле есть хотя бы один чип.
     * После удаления последнего чипа плейсхолдер отображается снова.
     * @default false
     */
    hidePlaceholderOnChips?: boolean;
    /**
     * Режим одной строки. Непоместившиеся чипы заменяются счётчиком.
     * @default false
     */
    singleLine?: boolean;
    /**
     * Отображение переполненного текста нативного поля при потере фокуса.
     * @default 'ellipsis'
     */
    textOverflow?: 'ellipsis' | 'none';
    /**
     * Chips.
     */
    chips?: {
        /**
         * Массив чипов, которые будут отображаться в поле ввода.
         */
        value?: InputChip[];
        /**
         * Область удаления чипа: весь чип или только иконка закрытия.
         * @default close-icon
         */
        clickArea?: 'full' | 'close-icon';
        /**
         * Запрос на удаление чипа. Получает его value; список обновляет потребитель.
         */
        onRemove?: (value: string) => void;
        /**
         * Максимальная ширина одного чипа. Длинная подпись обрезается многоточием.
         */
        maxWidth?: CSSProperties['maxWidth'];
        /**
         * Максимальная ширина контейнера чипов в режиме singleLine.
         */
        containerMaxWidth?: CSSProperties['maxWidth'];
        /**
         * Кастомное содержимое чипа. При наличии onRemove core сохраняет фокус и удаление с клавиатуры.
         */
        renderChip?: (chip: InputChip, index: number, state: InputChipRenderState) => ReactNode;
        /**
         * Кастомный счётчик чипов, скрытых в режиме singleLine.
         */
        renderCounter?: (count: number) => ReactNode;
    };
    /**
     * Свойства индикатора.
     */
    indicator?: {
        /**
         * Выбор индикатора.
         */
        value?: 'required' | 'optional';
        /**
         * Выравнивание индикатора.
         * @default right
         */
        placement?: 'left' | 'right';
        /**
         * Подпись для указания необязательности поля.
         */
        optionalText?: string;
    };
    /**
     * Свойства лейбла.
     */
    label?: {
        /**
         * Метка-подпись к элементу
         */
        value?: string;
        /**
         * Расположение подписи. При none значение используется как доступное имя поля.
         * @default outer
         */
        placement?: 'outer' | 'inner' | 'none';
        /**
         * Одновременно отображает label и placeholder (при пустом вводе)
         */
        keepPlaceholder?: boolean;
    };
    /**
     * Свойства подсказки.
     */
    hint?: {
        /**
         * Текст тултипа
         */
        value?: string;
        /**
         * Способ открытия тултипа - наведение или клик мышью
         */
        trigger?: 'hover' | 'click';
        /**
         * Иконка, рядом с которым произойдет вызов всплывающего окна.
         * Если свойство не задано, применится иконка по умолчанию.
         */
        targetIcon?: ReactNode;
        /**
         * Расположение иконки подсказки, когда отсутствует label
         * или же label.placement='inner'.
         * @default `outer`
         */
        targetPlacement?: 'inner' | 'outer';
        /**
         * Направление раскрытия тултипа.
         */
        placement?: 'top' | 'right' | 'bottom' | 'left';
        /**
         * Видимость стрелки (хвоста).
         */
        hasArrow?: boolean;
        /**
         * Отступ окна относительно элемента, у которого оно вызвано.
         * @default
         * [0, 8]
         */
        offset?: [number, number];
        /**
         * Ширина окна (в rem).
         */
        width?: string;
        /**
         * Слот для контента слева, например `Icon`.
         */
        contentBefore?: ReactNode;
    };
};
