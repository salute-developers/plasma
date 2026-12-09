import React, { forwardRef } from 'react';
import type { ComponentProps } from 'react';
import { navigationDrawerConfig, component, mergeConfig } from '@salutejs/plasma-new-hope/styled-components';

import { config } from './NavigationDrawer.config';

const mergedConfig = mergeConfig(navigationDrawerConfig, config);
const NavigationDrawerBase = component(mergedConfig);

/**
 * Статичное боковое навигационное меню с подписями пунктов.
 * Для сворачивания и режимов drawer/overlay используйте NavigationRail.
 * Свойства mode, opened и onHide устарели.
 */
export const NavigationDrawer = forwardRef<HTMLDivElement, ComponentProps<typeof NavigationDrawerBase>>(
    ({ sectionIconPlacement = 'end', ...props }, ref) => (
        <NavigationDrawerBase ref={ref} {...props} sectionIconPlacement={sectionIconPlacement} />
    ),
);

NavigationDrawer.displayName = 'NavigationDrawer';
