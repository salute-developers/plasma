// NOTE: import { SerializedStyles } from "@emotion/react";
export interface SerializedStyles {
    name: string;
    styles: string;
    map?: string;
    next?: SerializedStyles;
}

export type PolymorphicClassName = string | SerializedStyles | readonly any[];

export type CSSProperties = {
    [key: string]: string | number | CSSProperties;
};

export type CSS = (
    strings: TemplateStringsArray,
    ...exprs: Array<string | number | CSSProperties>
) => PolymorphicClassName;

export type HTMLAttributesWithoutOnChange<T = HTMLElement> = Omit<React.HTMLAttributes<T>, 'onChange'>;
export type HTMLAttributesWithoutOnChangeAndDefaultValue<T = HTMLElement> = Omit<
    React.HTMLAttributes<T>,
    'onChange' | 'defaultValue'
>;
export type HTMLAttributesWithoutDraggable<T = HTMLElement> = Omit<
    React.HTMLAttributes<T>,
    'onDragStart' | 'onDragEnter' | 'onDragOver' | 'onDragLeave' | 'onDragEnd' | 'onDrop'
>;

export type InputHTMLAttributesWithoutDraggable<
    T = HTMLInputElement,
    V extends string | number | symbol = never
> = Omit<
    React.InputHTMLAttributes<T>,
    'onDragStart' | 'onDragEnter' | 'onDragOver' | 'onDragLeave' | 'onDragEnd' | 'onDrop' | V
>;

export type RootProps<
    RefElement extends HTMLElement,
    Element extends React.HTMLAttributes<HTMLElement> | HTMLAttributesWithoutOnChange<HTMLElement>
> = React.FunctionComponent<{ children?: React.ReactNode } & Element & React.RefAttributes<RefElement>>;

export type RootPropsOmitOnChange<
    RefElement extends HTMLElement,
    Element extends HTMLAttributesWithoutOnChange<HTMLElement>
> = React.FunctionComponent<{ children?: React.ReactNode } & React.RefAttributes<RefElement> & Element>;

export type RootPropsOmitOnChangeAndDefaultValue<
    RefElement extends HTMLElement,
    Element extends HTMLAttributesWithoutOnChangeAndDefaultValue<HTMLElement>
> = React.FunctionComponent<{ children?: React.ReactNode } & React.RefAttributes<RefElement> & Element>;

export type RootPropsOmitDraggable<
    RefElement extends HTMLElement,
    Element extends HTMLAttributesWithoutDraggable<HTMLElement>
> = React.FunctionComponent<{ children?: React.ReactNode } & React.RefAttributes<RefElement> & Element>;

export type Variant = {
    css?: PolymorphicClassName;
    attrs?: boolean;
    true?: PolymorphicClassName;
} & Record<any, any>;

export type HTMLAnyAttributes = Record<string, any>;

export type HTMLTagList = string | React.ElementType;

export type Variants = Record<string, Variant>;

export type PropsType<J extends Variants = Variants> = {
    [L in keyof J]?: keyof J[L] extends 'true' ? boolean : keyof J[L];
};

export type Filter<T extends {} = {}, U extends string = string> = {
    [k in keyof T]: k extends U ? unknown : T[k];
};

export interface Intersection {
    style: PolymorphicClassName;
}

/**
 * Конфигурация @media запроса
 * @experimental
 */
export type MediaQueryRule = {
    /**
     * Нижняя граница диапазона ширины viewport (min-width) в px.
     */
    from?: number;
    /**
     * Верхняя граница диапазона ширины viewport (max-width) в px.
     */
    to?: number;
    /**
     * Декларации size-токенов, применяемые внутри медиа-запроса.
     */
    size: string;
};

/** Настройки движка в `options` конфига компонента. */
export interface ComponentConfigOptions {
    /**
     * Порядок стилей корня «инвариант → вариации → пересечения»: `invariants` сразу после `base`.
     * Без настройки — прежний порядок, `invariants` последними.
     */
    invariantsFirst?: boolean;
    /**
     * Вариации, которые раскладка не передаёт главному корню (у `TextField` — `chipView`). Объявляет базовый конфиг
     * компонента. Пара пересечения с ключом из списка берёт значение корня, а если корень этот проп не получил —
     * значение пропа компонента, сведённого с `defaults`; пара с другим ключом — только значение корня.
     * Без списка (или не массив) — только пропсы корня.
     */
    intersectionsByComponentProps?: readonly string[];
}

export interface ComponentConfig<
    Tag extends HTMLTagList = React.ElementType,
    VariantList extends Variants = Variants,
    VariantsProps extends PropsType<VariantList> = {},
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    LayoutProps extends React.HTMLAttributes<HTMLElement> | Record<string, any> | undefined = React.HTMLAttributes<
        HTMLElement
    >
> {
    name: string;
    layout: (Root: React.FunctionComponent) => (props: LayoutProps | VariantsProps) => React.ReactElement | null;
    tag: Tag;
    base: PolymorphicClassName;
    variations: VariantList;
    defaults: Partial<Record<string, string>>;
    intersections?: Intersection[];
    invariants?: PolymorphicClassName;
    /**
     * Поведение движка, которое включает конфиг, а не ядро: конфиги, написанные вручную, его не задают и работают
     * как до появления этих настроек.
     */
    options?: ComponentConfigOptions;
    /**
     * Предсобранный CSS-блок для @media запроса
     * @experimental
     */
    responsive?: PolymorphicClassName;
}
