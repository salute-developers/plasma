import { describe, expect, it } from 'vitest';

import { resolveRuntimeProps } from './runtimeProps';
import type { RuntimeSpec } from './runtimeProps';

const keys = { labelPlacement: { values: ['none', 'outer', 'inner'], default: 'outer' } };

const spec = (rules: RuntimeSpec['rules']): RuntimeSpec => ({ keys, rules });

describe('resolveRuntimeProps', () => {
    it('применяет правила по порядку: позднее сработавшее перекрывает раннее', () => {
        const rules = spec([
            { when: { size: 'xs' }, props: { labelPlacement: 'inner' } },
            { when: { size: 'xs', view: 'accent' }, props: { labelPlacement: 'none' } },
        ]);

        expect(resolveRuntimeProps(rules, { size: 'xs', view: 'accent' }, {})).toEqual({ labelPlacement: 'none' });
        expect(resolveRuntimeProps(rules, { size: 'xs', view: 'default' }, {})).toEqual({ labelPlacement: 'inner' });
    });

    it('правило инварианта (when: {}) в конце перекрывает вариации и пересечения', () => {
        const rules = spec([
            { when: { size: 'xs' }, props: { labelPlacement: 'inner' } },
            { when: { size: 'xs', view: 'accent' }, props: { labelPlacement: 'none' } },
            { when: {}, props: { labelPlacement: 'outer' } },
        ]);

        expect(resolveRuntimeProps(rules, { size: 'xs', view: 'accent' }, {})).toEqual({ labelPlacement: 'outer' });
    });

    it.each([[undefined], [null], ['']])('проп %s дополняется значением из defaults', (size) => {
        const rules = spec([{ when: { size: 'xs' }, props: { labelPlacement: 'none' } }]);

        expect(resolveRuntimeProps(rules, { size }, { size: 'xs' })).toEqual({ labelPlacement: 'none' });
    });

    it('явный проп важнее defaults', () => {
        const rules = spec([{ when: { size: 'xs' }, props: { labelPlacement: 'none' } }]);

        expect(resolveRuntimeProps(rules, { size: 'm' }, { size: 'xs' })).toEqual({ labelPlacement: 'outer' });
    });

    it('флаговая вариация сравнивается с true', () => {
        const rules = spec([{ when: { pilled: true }, props: { labelPlacement: 'none' } }]);

        expect(resolveRuntimeProps(rules, { pilled: true }, {})).toEqual({ labelPlacement: 'none' });
        expect(resolveRuntimeProps(rules, { pilled: 'true' }, {})).toEqual({ labelPlacement: 'outer' });
        expect(resolveRuntimeProps(rules, {}, {})).toEqual({ labelPlacement: 'outer' });
    });

    it('без сработавшего правила берёт значение одноимённого пропа из списка', () => {
        expect(resolveRuntimeProps(spec([]), { labelPlacement: 'inner' }, {})).toEqual({ labelPlacement: 'inner' });
        expect(resolveRuntimeProps(spec([]), {}, { labelPlacement: 'none' })).toEqual({ labelPlacement: 'none' });
    });

    it('без правила и без допустимого пропа берёт default ключа', () => {
        expect(resolveRuntimeProps(spec([]), {}, {})).toEqual({ labelPlacement: 'outer' });
        expect(resolveRuntimeProps(spec([]), { labelPlacement: 'left' }, {})).toEqual({ labelPlacement: 'outer' });
    });

    it('игнорирует в правилах ключи вне spec.keys и значения вне списка', () => {
        const rules = spec([
            { when: {}, props: { labelPlacement: 'inner' } },
            { when: {}, props: { labelPlacement: 'left', other: 'x' } },
        ]);

        expect(resolveRuntimeProps(rules, {}, {})).toEqual({ labelPlacement: 'inner' });
    });

    it('значение потребителя в _runtimeProps перекрывает вычисленное', () => {
        const rules = spec([{ when: { size: 'xs' }, props: { labelPlacement: 'none' } }]);

        expect(resolveRuntimeProps(rules, { size: 'xs', _runtimeProps: { labelPlacement: 'outer' } }, {})).toEqual({
            labelPlacement: 'outer',
        });
        expect(resolveRuntimeProps(rules, { size: 'xs', _runtimeProps: {} }, {})).toEqual({ labelPlacement: 'none' });
    });

    it('значения потребителя вне spec.keys и вне списка игнорируются', () => {
        const rules = spec([{ when: { size: 'xs' }, props: { labelPlacement: 'none' } }]);

        expect(
            resolveRuntimeProps(rules, { size: 'xs', _runtimeProps: { labelPlacement: 'left', unknown: 'x' } }, {}),
        ).toEqual({ labelPlacement: 'none' });
    });

    it('ключи прототипа не считаются ключами спецификации', () => {
        const rules = spec([{ when: {}, props: { toString: 'outer', labelPlacement: 'inner' } }]);

        expect(resolveRuntimeProps(rules, { _runtimeProps: { toString: 'outer' } }, {})).toEqual({
            labelPlacement: 'inner',
        });
    });
});
