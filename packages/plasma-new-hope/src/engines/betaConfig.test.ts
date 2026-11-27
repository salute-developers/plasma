import { describe, expect, it } from 'vitest';

import { resolveBetaConfiguration } from './betaConfig';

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

describe('resolveBetaConfiguration', () => {
    it('выбирает конфигурацию по appearance и использует отмеченную default-конфигурацию', () => {
        expect(resolveBetaConfiguration(configurations, { appearance: 'inner' })).toBe(configurations.inner);
        expect(resolveBetaConfiguration(configurations, {})).toBe(configurations.outer);
    });

    it.each([[undefined], [null], ['']])('использует default-конфигурацию при значении %s', (appearance) => {
        expect(resolveBetaConfiguration(configurations, { appearance })).toBe(configurations.outer);
    });

    it.each(['unknown', 'constructor', 'toString', '__proto__'])(
        'возвращает конфигурацию по умолчанию для appearance=%s',
        (appearance) => {
            expect(resolveBetaConfiguration(configurations, { appearance })).toBe(configurations.outer);
        },
    );
});
