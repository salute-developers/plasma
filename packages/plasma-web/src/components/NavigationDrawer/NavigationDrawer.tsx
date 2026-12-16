import { component, mergeConfig, navigationDrawerConfig } from '@salutejs/plasma-new-hope/styled-components';

import { config } from './NavigationDrawer.config';

const mergedConfig = mergeConfig(navigationDrawerConfig, config);

/**
 * Статичное боковое навигационное меню с подписями пунктов.
 * Для сворачивания и режимов drawer/overlay используйте NavigationRail
 * (в пакетах, где он доступен). Свойства mode, opened и onHide устарели.
 */
export const NavigationDrawer = component(mergedConfig);
