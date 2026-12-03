import React, { createRef, forwardRef } from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

import { withRuntimeProps } from './runtimeProps';
import type { RuntimeSpec } from './runtimeProps';

type Props = { size?: string; labelPlacement?: string; _runtimeProps?: { labelPlacement?: string } };

const Base = forwardRef<HTMLDivElement, Props>(({ size, labelPlacement, _runtimeProps: runtimeProps }, ref) => (
    <div
        ref={ref}
        data-testid="base"
        data-size={size}
        data-variation={labelPlacement}
        data-behavior={runtimeProps?.labelPlacement}
    />
));
Base.displayName = 'Base';

const spec: RuntimeSpec = {
    keys: { labelPlacement: { values: ['none', 'outer', 'inner'], default: 'outer' } },
    rules: [{ when: { size: 'xs', labelPlacement: 'outer' }, props: { labelPlacement: 'none' } }],
};

const getBase = () => document.querySelector('[data-testid="base"]') as HTMLElement;

describe('withRuntimeProps', () => {
    it('передаёт вычисленные рантайм-пропсы в _runtimeProps и не меняет остальные пропсы', async () => {
        const Wrapped = withRuntimeProps(Base, spec, { size: 'm' });

        await render(<Wrapped size="xs" labelPlacement="outer" />);

        expect(getBase().dataset.variation).toBe('outer');
        expect(getBase().dataset.behavior).toBe('none');
    });

    it('учитывает defaults и запасные значения', async () => {
        const Wrapped = withRuntimeProps(Base, spec, { size: 'xs', labelPlacement: 'outer' });

        await render(<Wrapped />);

        expect(getBase().dataset.behavior).toBe('none');
    });

    it('значение потребителя перекрывает правила', async () => {
        const Wrapped = withRuntimeProps(Base, spec, {});

        await render(<Wrapped size="xs" labelPlacement="outer" _runtimeProps={{ labelPlacement: 'inner' }} />);

        expect(getBase().dataset.behavior).toBe('inner');
    });

    it('пробрасывает ref и задаёт displayName', async () => {
        const Wrapped = withRuntimeProps(Base, spec, {});
        const ref = createRef<HTMLDivElement>();

        await render(<Wrapped ref={ref} />);

        expect(ref.current).toBe(getBase());
        expect((Wrapped as React.ComponentType).displayName).toBe('withRuntimeProps(Base)');
    });
});
