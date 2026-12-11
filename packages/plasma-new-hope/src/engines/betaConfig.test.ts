import { describe, expect, it } from 'vitest';

import { resolveBetaConfiguration } from './betaConfig';
import type { BetaConfig } from './betaConfig';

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

describe('resolveBetaConfiguration', () => {
    it('выбирает конфигурацию по appearance и применяет defaults', () => {
        expect(resolveBetaConfiguration(config, { appearance: 'inner' })).toBe(config.configurations.inner);
        expect(resolveBetaConfiguration(config, {})).toBe(config.configurations.outer);
    });

    it.each([[undefined], [null], ['']])('использует appearance из defaults при значении %s', (appearance) => {
        expect(resolveBetaConfiguration(config, { appearance })).toBe(config.configurations.outer);
    });

    it('возвращает конфигурацию по умолчанию для неизвестного appearance', () => {
        expect(resolveBetaConfiguration(config, { appearance: 'unknown' })).toBe(config.configurations.outer);
    });

    it('проверяет совместимость тестовой конфигурации с контрактом движка', () => {
        const betaConfig: BetaConfig = config;
        expect(betaConfig).toBe(config);
    });
});
