import { navigationRailConfig, component, mergeConfig } from '@salutejs/plasma-new-hope/styled-components';

import { config } from './NavigationRail.config';

const mergedConfig = mergeConfig(navigationRailConfig, config);

/**
 * Боковая навигация со сворачиванием до иконок и режимами drawer/overlay.
 * Для постоянно развёрнутого меню с подписями используйте NavigationDrawer.
 */
export const NavigationRail = component(mergedConfig);
