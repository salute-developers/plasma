import React from 'react';

import { _component } from './styled-components';
import type {
    ComponentConfig,
    HTMLTagList,
    PropsType,
    Variants,
    HTMLAttributesWithoutOnChange,
    HTMLAttributesWithoutOnChangeAndDefaultValue,
    HTMLAttributesWithoutDraggable,
    InputHTMLAttributesWithoutDraggable,
} from './types';

export const mergeConfig = <
    Tag extends HTMLTagList,
    VariantList extends Variants,
    VariantsProps extends PropsType<VariantList>,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    LayoutPropsBase extends
        | React.HTMLAttributes<HTMLElement>
        | HTMLAttributesWithoutOnChange<HTMLElement>
        | HTMLAttributesWithoutOnChangeAndDefaultValue<HTMLElement>
        | HTMLAttributesWithoutDraggable<HTMLElement>
        | InputHTMLAttributesWithoutDraggable<HTMLInputElement>
        | Record<string, any>,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    LayoutPropsUser extends
        | React.HTMLAttributes<HTMLElement>
        | HTMLAttributesWithoutOnChange<HTMLElement>
        | HTMLAttributesWithoutOnChangeAndDefaultValue<HTMLElement>
        | HTMLAttributesWithoutDraggable<HTMLElement>
        | InputHTMLAttributesWithoutDraggable<HTMLInputElement>
        | Record<string, any>
        | undefined = undefined
>(
    baseConfig: ComponentConfig<Tag, Variants, PropsType & LayoutPropsBase, LayoutPropsBase>,
    userConfig?: Partial<ComponentConfig<Tag, VariantList, VariantsProps, LayoutPropsUser>>,
) => {
    const res = { ...baseConfig, ...userConfig };

    if (res.variations) {
        // copy variations base css
        // eslint-disable-next-line guard-for-in
        for (const key in res.variations) {
            const variant = baseConfig.variations[key];

            res.variations[key].css = variant?.css;
            /* start of bad decision */
            if (!res.variations[key].true && variant?.true) {
                res.variations[key].true = variant.true;
            }
            /* end of bad decision */
            if (variant?.attrs) {
                res.variations[key].attrs = variant.attrs;
            }
        }
    }

    // eslint-disable-next-line guard-for-in
    for (const key in baseConfig.defaults || {}) {
        if (!(key in res.defaults)) {
            res.defaults[key] = baseConfig.defaults[key];
        }
    }

    return res as ComponentConfig<
        Tag,
        VariantList,
        PropsType<VariantList>,
        LayoutPropsUser extends undefined ? LayoutPropsBase : LayoutPropsUser
    >;
};

// INFO: Метод, который проводит слияние двух объектов
// INFO: если значение явно указанно как undefined/null/пустая строка, то будет взято значение указанное в default
function mergeWithoutNullable(defaults: any, componentProps: any) {
    const props = Object.keys(defaults).reduce((acc, key) => {
        return {
            ...acc,
            [key]: [null, undefined, ''].includes(componentProps[key]) ? defaults[key] : componentProps[key],
        };
    }, {});

    return { ...componentProps, ...props };
}

export function component<
    Tag extends HTMLTagList,
    VariantList extends Variants,
    VariantsProps extends PropsType<VariantList>,
    LayoutProps extends
        | React.HTMLAttributes<HTMLElement>
        | HTMLAttributesWithoutOnChange<HTMLElement>
        | HTMLAttributesWithoutOnChangeAndDefaultValue<HTMLElement>
        | HTMLAttributesWithoutDraggable<HTMLElement>
        | InputHTMLAttributesWithoutDraggable<HTMLInputElement>
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        | Record<string, any>
>(
    config: ComponentConfig<Tag, VariantList, VariantsProps, LayoutProps>,
): React.FunctionComponent<VariantsProps & LayoutProps> {
    // INFO: Контекст отдельный на каждый конфиг: корень другого компонента, отрисованный
    // INFO: внутри поддерева этого (render-prop, портал), не прочитает его пропсы.
    // INFO: Провайдер нужен только конфигу с пересечениями, который включил их сопоставление
    // INFO: по пропсам компонента; без флага движок работает как до его появления.
    const hasIntersections = Boolean(config.options?.intersectionsByComponentProps && config.intersections?.length);
    const PropsContext = hasIntersections ? React.createContext<Record<string, any> | null>(null) : undefined;
    const Comp = config.layout(_component((config as unknown) as ComponentConfig, PropsContext));

    return React.forwardRef<VariantsProps & LayoutProps, any>((props, ref) => {
        const mergedProps = mergeWithoutNullable(config?.defaults, props);

        if (!PropsContext) {
            return <Comp {...mergedProps} ref={ref} />;
        }

        return (
            <PropsContext.Provider value={mergedProps}>
                <Comp {...mergedProps} ref={ref} />
            </PropsContext.Provider>
        );
    });
}
