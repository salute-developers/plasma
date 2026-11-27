import React, { forwardRef } from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

import { withBetaConfig } from './betaConfig';
import type { BetaConfiguration } from './betaConfig';

type Props = {
    appearance?: string;
    size?: string;
    _betaConfig?: BetaConfiguration & { styles: { className: string } };
    _runtimeProps?: { labelPlacement?: string };
};

const Base = forwardRef<HTMLDivElement, Props>(({ _betaConfig, _runtimeProps: runtimeProps, size }, ref) => (
    <div
        ref={ref}
        data-testid="base"
        data-config={_betaConfig?.styles.className}
        data-behavior={runtimeProps?.labelPlacement}
        data-size={size}
    />
));
Base.displayName = 'Base';

const configurations = {
    outer: {
        defaults: { appearance: 'outer', size: 'l' },
        styles: { className: 'outer' },
        runtimeProps: { labelPlacement: 'outer' },
    },
    inner: {
        defaults: { size: 'm' },
        styles: { className: 'inner' },
        runtimeProps: { labelPlacement: 'inner' },
    },
} as const;

const getBase = () => document.querySelector('[data-testid="base"]') as HTMLElement;

describe('withBetaConfig', () => {
    it('применяет defaults отмеченной default-конфигурации', async () => {
        const Wrapped = withBetaConfig(Base, configurations);
        await render(<Wrapped />);

        expect(getBase().dataset.config).toBe('outer');
        expect(getBase().dataset.behavior).toBe('outer');
        expect(getBase().dataset.size).toBe('l');
    });

    it('применяет defaults выбранной appearance и не позволяет переопределить runtime извне', async () => {
        const Wrapped = withBetaConfig(Base, configurations);
        await render(<Wrapped appearance="inner" _runtimeProps={{ labelPlacement: 'outer' }} />);

        expect(getBase().dataset.config).toBe('inner');
        expect(getBase().dataset.behavior).toBe('inner');
        expect(getBase().dataset.size).toBe('m');
        expect((Wrapped as React.ComponentType).displayName).toBe('withBetaConfig(Base)');
    });
});
