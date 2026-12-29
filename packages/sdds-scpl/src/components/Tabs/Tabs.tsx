import React, { ComponentProps, forwardRef } from 'react';
import {
    horizontalTabsConfig,
    verticalTabsConfig,
    component,
    mergeConfig,
    BaseTabsProps,
    createConditionalComponent,
} from '@salutejs/plasma-new-hope/styled-components';

import { config as segmentConfig } from './horizontal/HorizontalTabs.segment.config';
import { config as horizontalConfig } from './horizontal/HorizontalTabs.config';
import { config as verticalConfig } from './vertical/VerticalTabs.config';
import { config as verticalSegmentConfig } from './vertical/VerticalTabs.segment.config';

const mergedHorizontalTabsConfig = mergeConfig(horizontalTabsConfig, horizontalConfig);
const mergedVerticalTabsConfig = mergeConfig(verticalTabsConfig, verticalConfig);

const HorizontalTabs = component(mergedHorizontalTabsConfig);
const VerticalTabs = component(mergedVerticalTabsConfig);

type Sizes = keyof typeof horizontalConfig['variations']['size'];
type Views = keyof typeof horizontalConfig['variations']['view'];

// TODO: удалить после отказа от deprecated props
type CustomHorizontalTabsProps = {
    /**
     * Расположение табов
     */
    orientation?: 'horizontal';
    /**
     * Наличие divider
     * @default true
     */
    hasDivider?: boolean;
    /**
     * Табы растянуты на доступную область
     * @default false
     */
    stretch?: boolean;
    /**
     * Табы c округлым border-radius
     * @deprecated
     * @default false
     */
    pilled?: boolean;
    /**
     * Вид табов
     */
    view?: Views;
    /**
     * Размер табов
     */
    size?: Sizes;
    /**
     * Уберет скругление с выбранной стороны и подвинет контейнер
     * @deprecated
     */
    outsideScroll?: boolean | { left?: string; right?: string };
};

type TabsDefaultProps = (BaseTabsProps & CustomHorizontalTabsProps) | ComponentProps<typeof VerticalTabs>;

const TabsDefault = forwardRef<HTMLDivElement, TabsDefaultProps>((props, ref) => {
    if (props.orientation === 'vertical') {
        return <VerticalTabs ref={ref} {...props} />;
    }

    return <HorizontalTabs ref={ref} {...(props as any)} />;
});

const HorizontalTabsSegment = component(mergeConfig(horizontalTabsConfig, segmentConfig));
const VerticalTabsSegment = component(mergeConfig(verticalTabsConfig, verticalSegmentConfig));
type TabsSegmentProps = ComponentProps<typeof HorizontalTabsSegment> | ComponentProps<typeof VerticalTabsSegment>;

const TabsSegment = forwardRef<HTMLDivElement, TabsSegmentProps>((props, ref) => {
    if (props.orientation === 'vertical') {
        return <VerticalTabsSegment ref={ref} {...props} />;
    }
    return <HorizontalTabsSegment ref={ref} {...props} />;
});

/**
 * Контейнер вкладок, основной компонент для пользовательской сборки вкладок.
 */
export const Tabs = createConditionalComponent({ default: TabsDefault, segment: TabsSegment });
export type TabsProps = ComponentProps<typeof Tabs>;
