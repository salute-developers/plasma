import React, { forwardRef } from 'react';

import { resolveRuntimeProps, withDefaults } from './runtimeProps';
import type { RuntimeSpec } from './runtimeProps';

export type BetaConfiguration = {
    styles: unknown;
    runtimeProps?: Record<string, string>;
};

export type BetaConfig = {
    defaults: Record<string, unknown> & { appearance: string };
    configurations: Record<string, BetaConfiguration>;
    runtime: RuntimeSpec;
};

export function resolveBetaConfiguration<C extends BetaConfig>(
    config: C,
    props: Record<string, unknown>,
): C['configurations'][keyof C['configurations']] {
    const merged = withDefaults(props, config.defaults);
    const configurations = config.configurations as Record<string, C['configurations'][keyof C['configurations']]>;
    const appearance = String(merged.appearance);

    return configurations[appearance] ?? configurations[config.defaults.appearance];
}

const getDisplayName = (component: React.ComponentType<any>) => component.displayName || component.name || 'Component';

export function withBetaConfig<C extends React.ComponentType<any>>(component: C, config: BetaConfig): C {
    const Component = component as React.ComponentType<any>;

    const Wrapped = forwardRef<unknown, Record<string, unknown>>((props, ref) => {
        const merged = withDefaults(props, config.defaults);
        const configuration = resolveBetaConfiguration(config, merged);
        const runtimeProps = resolveRuntimeProps(
            config.runtime,
            { ...merged, _runtimeProps: configuration.runtimeProps },
            config.defaults,
        );

        return <Component {...merged} _betaConfig={configuration} _runtimeProps={runtimeProps} ref={ref} />;
    });

    Wrapped.displayName = `withBetaConfig(${getDisplayName(Component)})`;

    return (Wrapped as unknown) as C;
}
