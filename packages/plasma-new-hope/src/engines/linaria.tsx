import React, { forwardRef, useContext } from 'react';
import cls from 'classnames';

// TODO: #1008 Избавиться от импортов и переделать addFocus
import 'focus-visible';
import { getStaticVariants, getDynamicVariants, getIntersectionStyles } from './utils';
import type { ComponentPropsContext } from './utils';
import { ComponentConfig, HTMLAnyAttributes } from './types';

/* eslint-disable no-underscore-dangle */
/**
 * `propsContext` — контекст, через который `component()` передаёт пропсы компонента,
 * сведённые с `defaults`, конфигу с `options.intersectionsByComponentProps`; по ним сопоставляются `intersections`.
 */
export const _component = (componentConfig: ComponentConfig, propsContext?: ComponentPropsContext) => {
    const { tag, base, name, intersections, invariants, responsive } = componentConfig;
    const invariantsFirst = Boolean(componentConfig.options?.invariantsFirst);

    const staticVariants = getStaticVariants(componentConfig);
    const dynamicVariants = getDynamicVariants(componentConfig);

    // INFO: Контекст задан на всё время жизни корня, поэтому хук вызывается или не вызывается всегда одинаково.
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const readComponentProps = propsContext ? () => useContext(propsContext) : () => null;

    const component = forwardRef<HTMLElement, HTMLAnyAttributes>((props, ref) => {
        const componentProps = readComponentProps();
        const { className, as, forwardedAs, responsive: responsiveProp, ...rest } = props;
        const variants = dynamicVariants(rest);
        const intersectionStyles = getIntersectionStyles(rest, intersections, componentProps) as string[];

        const rootClassName = cls(
            className,
            base as string,
            // INFO: Порядок — как у других движков; в css-сборке каскад задаёт порядок разделов в исходнике конфига.
            invariantsFirst && (invariants as string),
            ...(staticVariants as string[]),
            ...variants,
            ...intersectionStyles,
            responsiveProp && (responsive as string),
            !invariantsFirst && (invariants as string),
        );

        // styled-components do it inside
        // filter props
        const baseProps: HTMLAnyAttributes = {};
        for (const key in rest) {
            if (!(key in componentConfig.variations)) {
                baseProps[key] = rest[key];
            }
        }

        baseProps.ref = ref;

        // styled-components do it inside
        // add props that should be attr( disabled for example)
        const htmlAttrs: HTMLAnyAttributes = {};
        for (const key in componentConfig.variations || {}) {
            if (key in rest) {
                const variant = componentConfig.variations[key];

                const { attrs } = variant;
                if (typeof attrs === 'boolean') {
                    htmlAttrs[key] = rest[key];
                }
            }
        }

        const Root = as || forwardedAs || (tag as React.ElementType);

        return <Root className={rootClassName} {...htmlAttrs} {...baseProps} />;
    });
    if (name) {
        component.displayName = name;
    }
    return component;
};
