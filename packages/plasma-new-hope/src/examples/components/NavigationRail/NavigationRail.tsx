import { component, mergeConfig } from '../../../engines';
import { navigationRailConfig } from '../../../components/NavigationRail';

import { config } from './NavigationRail.config';

const mergedConfig = mergeConfig(navigationRailConfig, config);

/**
 * Компонент NavigationRail.
 */
export const NavigationRail = component(mergedConfig);
