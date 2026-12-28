import React, { ComponentProps } from 'react';
import {
    horizontalTabItemConfig,
    horizontalIconTabItemConfig,
    verticalTabItemConfig,
    verticalIconTabItemConfig,
    component,
    mergeConfig,
    fixedForwardRef,
    createConditionalComponent,
} from '@salutejs/plasma-new-hope/styled-components';

import { config as segmentConfig } from './horizontal/HorizontalTabItem.segment.config';
import { config as iconSegmentConfig } from './horizontal/HorizontalIconTabItem.segment.config';
import { config as horizontalConfig } from './horizontal/HorizontalTabItem.config';
import { config as horizontalIconConfig } from './horizontal/HorizontalIconTabItem.config';
import { config as verticalConfig } from './vertical/VerticalTabItem.config';
import { config as verticalIconConfig } from './vertical/VerticalIconTabItem.config';
import { config as verticalSegmentConfig } from './vertical/VerticalTabItem.segment.config';
import { config as verticalIconSegmentConfig } from './vertical/VerticalIconTabItem.segment.config';

const mergedHorizontalTabItemConfig = mergeConfig(horizontalTabItemConfig, horizontalConfig);
const HorizontalTabItem = component(mergedHorizontalTabItemConfig);

const mergedHorizontalIconTabItemConfig = mergeConfig(horizontalIconTabItemConfig, horizontalIconConfig);
const HorizontalIconTabItem = component(mergedHorizontalIconTabItemConfig);

const mergedVerticalTabItemConfig = mergeConfig(verticalTabItemConfig, verticalConfig);
const VerticalTabItem = component(mergedVerticalTabItemConfig);

const mergedVerticalIconTabItemConfig = mergeConfig(verticalIconTabItemConfig, verticalIconConfig);
const VerticalIconTabItem = component(mergedVerticalIconTabItemConfig);

export type HorizontalTabItemProps = ComponentProps<typeof HorizontalTabItem>;
export type VerticalTabItemProps = ComponentProps<typeof VerticalTabItem>;

type TabItemDefaultProps = HorizontalTabItemProps | VerticalTabItemProps;

const TabItemDefault = fixedForwardRef<HTMLButtonElement, TabItemDefaultProps>((props: TabItemDefaultProps, ref) => {
    if (props.orientation === 'vertical') {
        return <VerticalTabItem ref={ref} {...(props as VerticalTabItemProps)} />;
    }

    return <HorizontalTabItem ref={ref} {...(props as HorizontalTabItemProps)} />;
});

export type HorizontalIconTabItemProps = ComponentProps<typeof HorizontalIconTabItem>;
export type VerticalIconTabItemProps = ComponentProps<typeof VerticalIconTabItem>;

type IconTabItemDefaultProps = HorizontalIconTabItemProps | VerticalIconTabItemProps;

const IconTabItemDefault = fixedForwardRef<HTMLButtonElement, IconTabItemDefaultProps>(
    (props: IconTabItemDefaultProps, ref) => {
        if (props.orientation === 'vertical') {
            return <VerticalIconTabItem ref={ref} {...(props as VerticalIconTabItemProps)} />;
        }

        return <HorizontalIconTabItem ref={ref} {...(props as HorizontalIconTabItemProps)} />;
    },
);

const HorizontalTabItemSegment = component(mergeConfig(horizontalTabItemConfig, segmentConfig));
const HorizontalIconTabItemSegment = component(mergeConfig(horizontalIconTabItemConfig, iconSegmentConfig));
const VerticalTabItemSegment = component(mergeConfig(verticalTabItemConfig, verticalSegmentConfig));
const VerticalIconTabItemSegment = component(mergeConfig(verticalIconTabItemConfig, verticalIconSegmentConfig));

type TabItemSegmentProps =
    | ComponentProps<typeof HorizontalTabItemSegment>
    | ComponentProps<typeof VerticalTabItemSegment>;
type IconTabItemSegmentProps =
    | ComponentProps<typeof HorizontalIconTabItemSegment>
    | ComponentProps<typeof VerticalIconTabItemSegment>;

const TabItemSegment = fixedForwardRef<HTMLButtonElement, TabItemSegmentProps>((props, ref) => {
    if (props.orientation === 'vertical') {
        return <VerticalTabItemSegment ref={ref} {...props} />;
    }
    return <HorizontalTabItemSegment ref={ref} {...props} />;
});

const IconTabItemSegment = fixedForwardRef<HTMLButtonElement, IconTabItemSegmentProps>((props, ref) => {
    if (props.orientation === 'vertical') {
        return <VerticalIconTabItemSegment ref={ref} {...props} />;
    }
    return (
        <HorizontalIconTabItemSegment ref={ref} {...(props as ComponentProps<typeof HorizontalIconTabItemSegment>)} />
    );
});

/**
 * Элемент списка, недопустимо использовать вне компонента Tabs.
 */
export const TabItem = createConditionalComponent({ default: TabItemDefault, segment: TabItemSegment });
export const IconTabItem = createConditionalComponent({ default: IconTabItemDefault, segment: IconTabItemSegment });
export type TabItemProps = ComponentProps<typeof TabItem>;
export type IconTabItemProps = ComponentProps<typeof IconTabItem>;
