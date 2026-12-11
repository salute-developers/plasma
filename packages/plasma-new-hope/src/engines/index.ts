import { css as cssLibrary } from 'styled-components';

import type { CSS } from './types';

export const css = cssLibrary as CSS;
export { mergeConfig, component } from './common';
export { getResponsiveCSS } from './utils';
export { resolveRuntimeProps, withRuntimeProps } from './runtimeProps';
export type { RuntimeRule, RuntimeSpec } from './runtimeProps';
export { resolveBetaConfiguration, withBetaConfig } from './betaConfig';
export type { BetaConfig, BetaConfiguration } from './betaConfig';

export type {
    Variant,
    PropsType,
    ComponentConfig,
    ComponentConfigOptions,
    MediaQueryRule,
    RootProps,
    CSS,
    RootPropsOmitOnChange,
    RootPropsOmitOnChangeAndDefaultValue,
    RootPropsOmitDraggable,
} from './types';
