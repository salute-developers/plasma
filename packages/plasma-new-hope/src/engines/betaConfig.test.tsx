import React, { forwardRef } from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

import { withBetaConfig } from './betaConfig';
import type { BetaConfiguration } from './betaConfig';

type Props = {
    appearance?: string;
    _betaConfig?: BetaConfiguration & { styles: { className: string } };
    _runtimeProps?: { labelPlacement?: string };
};

const Base = forwardRef<HTMLDivElement, Props>(({ _betaConfig, _runtimeProps: runtimeProps }, ref) => (
    <div
        ref={ref}
        data-testid="base"
        data-config={_betaConfig?.styles.className}
        data-behavior={runtimeProps?.labelPlacement}
    />
));
Base.displayName = 'Base';

const config = {
    defaults: { appearance: 'outer' },
    configurations: {
        outer: { styles: { className: 'outer' }, runtimeProps: { labelPlacement: 'outer' } },
        inner: { styles: { className: 'inner' }, runtimeProps: { labelPlacement: 'inner' } },
    },
    runtime: {
        keys: { labelPlacement: { values: ['outer', 'inner'], default: 'outer' } },
        rules: [],
    },
} as const;

const getBase = () => document.querySelector('[data-testid="base"]') as HTMLElement;

describe('withBetaConfig', () => {
    it('передаёт конфигурацию и runtime-пропсы по умолчанию', async () => {
        const Wrapped = withBetaConfig(Base, config);
        await render(<Wrapped />);

        expect(getBase().dataset.config).toBe('outer');
        expect(getBase().dataset.behavior).toBe('outer');
    });

    it('подставляет выбранную конфигурацию и не позволяет переопределить её извне', async () => {
        const Wrapped = withBetaConfig(Base, config);
        await render(<Wrapped appearance="inner" _runtimeProps={{ labelPlacement: 'outer' }} />);

        expect(getBase().dataset.config).toBe('inner');
        expect(getBase().dataset.behavior).toBe('inner');
        expect((Wrapped as React.ComponentType).displayName).toBe('withBetaConfig(Base)');
    });
});
