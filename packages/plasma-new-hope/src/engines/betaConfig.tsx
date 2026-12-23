import React, { forwardRef } from 'react';

import { withDefaults } from './runtimeProps';

export type BetaConfiguration = {
    styles: unknown;
    runtimeProps?: Record<string, string>;
    defaults?: Record<string, unknown> & { appearance?: string };
};

type BetaConfigurations = Record<string, BetaConfiguration>;

const getDefaultAppearance = (configurations: BetaConfigurations) => {
    const marked = Object.values(configurations).find((configuration) => Boolean(configuration.defaults?.appearance));

    return marked?.defaults?.appearance ?? Object.keys(configurations)[0];
};

export function resolveBetaConfiguration<C extends BetaConfigurations>(
    configurations: C,
    props: Record<string, unknown>,
): C[keyof C] {
    const defaultAppearance = getDefaultAppearance(configurations);
    const merged = withDefaults(props, { appearance: defaultAppearance });
    const appearance = String(merged.appearance);
    const hasAppearance = Object.prototype.hasOwnProperty.call(configurations, appearance);
    const typedConfigurations = (configurations as unknown) as Record<string, C[keyof C]>;

    return hasAppearance ? typedConfigurations[appearance] : typedConfigurations[defaultAppearance];
}

const getDisplayName = (component: React.ComponentType<any>) => component.displayName || component.name || 'Component';

export function withBetaConfig<C extends React.ComponentType<any>>(
    component: C,
    configurations: BetaConfigurations,
): C {
    const Component = component as React.ComponentType<any>;
    const defaultAppearance = getDefaultAppearance(configurations);

    const Wrapped = forwardRef<unknown, Record<string, unknown>>((props, ref) => {
        const withAppearance = withDefaults(props, { appearance: defaultAppearance });
        const configuration = resolveBetaConfiguration(configurations, withAppearance);
        const merged = withDefaults(withAppearance, configuration.defaults ?? {});

        return (
            <Component {...merged} _betaConfig={configuration} _runtimeProps={configuration.runtimeProps} ref={ref} />
        );
    });

    Wrapped.displayName = `withBetaConfig(${getDisplayName(Component)})`;

    return (Wrapped as unknown) as C;
}
