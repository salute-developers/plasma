import React, { forwardRef, useContext } from 'react';
import { css } from '@emotion/react';
import styled from '@emotion/styled';

import { getStaticVariants, getDynamicVariants, getIntersectionStyles } from './utils';
import type { ComponentPropsContext } from './utils';
import { ComponentConfig, HTMLAnyAttributes, PolymorphicClassName } from './types';

export { css };

type RootProps = {
    base: PolymorphicClassName;
    staticVariants: PolymorphicClassName[];
    dynamicVariants: (props: HTMLAnyAttributes) => any[];
    intersectionStyles: PolymorphicClassName[];
    responsiveStyles?: PolymorphicClassName;
    invariants?: PolymorphicClassName;
};

// INFO: Шаблон байт в байт как до настройки `options.invariantsFirst`:
// конфиги, написанные вручную, получают те же стили и классы.
const Root = styled.div<RootProps>`
    ${({ base }) => base};
    ${({ staticVariants }) => staticVariants};
    ${({ dynamicVariants }) => dynamicVariants};
    ${({ intersectionStyles }) => intersectionStyles};
    ${({ responsiveStyles }) => responsiveStyles};
    ${({ invariants }) => invariants};
`;

// INFO: Порядок «инвариант → вариации → пересечения» для конфига с `options.invariantsFirst`.
const RootInvariantsFirst = styled.div<RootProps>`
    ${({ base }) => base};
    ${({ invariants }) => invariants};
    ${({ staticVariants }) => staticVariants};
    ${({ dynamicVariants }) => dynamicVariants};
    ${({ intersectionStyles }) => intersectionStyles};
    ${({ responsiveStyles }) => responsiveStyles};
`;

/* eslint-disable no-underscore-dangle */
/**
 * `options.invariantsFirst` выбирает корень с порядком «инвариант → вариации → пересечения»;
 * без флага — прежний корень. `propsContext` передаёт `component()` только конфигу с пересечением по вариации
 * из списка `options.intersectionsByComponentProps`: в нём пропсы компонента из списка, сведённые с `defaults`.
 * Без него корень контекст не читает.
 */
export const _component = (componentConfig: ComponentConfig, propsContext?: ComponentPropsContext) => {
    const { tag, base, intersections, invariants, responsive } = componentConfig;
    const invariantsFirst = Boolean(componentConfig.options?.invariantsFirst);
    const staticVariants = getStaticVariants(componentConfig);
    const dynamicVariants = getDynamicVariants(componentConfig);
    // INFO: Контекст задан на всё время жизни корня, поэтому хук вызывается или не вызывается всегда одинаково.
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const readComponentProps = propsContext ? () => useContext(propsContext) : () => null;

    // TODO: should we type tag as more then string ?
    const R = (invariantsFirst ? RootInvariantsFirst : Root).withComponent(tag as keyof JSX.IntrinsicElements);

    return forwardRef<HTMLElement, HTMLAnyAttributes>((props, ref) => {
        const componentProps = readComponentProps();
        const { responsive: responsiveProp, ...rest } = props;
        const intersectionStyles = getIntersectionStyles(rest, intersections, componentProps);
        const responsiveStyles = responsiveProp ? responsive : undefined;

        return (
            <R
                base={base}
                staticVariants={staticVariants}
                dynamicVariants={dynamicVariants}
                intersectionStyles={intersectionStyles}
                responsiveStyles={responsiveStyles}
                invariants={invariants}
                {...rest}
                ref={ref}
            />
        );
    });
};
