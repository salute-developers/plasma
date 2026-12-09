import { css } from '@salutejs/plasma-new-hope/styled-components';
import type { RuntimeRule, RuntimeSpec } from '@salutejs/plasma-new-hope/styled-components';

import type { ResolvedRelatedComponent, ResolvedRelatedRuntime } from './protocol';

/**
 * CSS-блок из CSS-переменных, как `toCSS` в `createThemeConfig` клиента
 * клиента DS Builder: `css` вызывается с массивом-шаблоном из одной строки.
 */
const toCSS = (vars: Record<string, string>) => {
    const entries = Object.entries(vars);

    if (entries.length === 0) {
        return css``;
    }

    const text = entries.map(([name, value]) => `${name}: ${value};`).join('\n');
    const template = (Object.assign([text], { raw: [text] }) as unknown) as TemplateStringsArray;

    return css(template);
};

const mapValues = <T, R>(record: Record<string, T>, map: (value: T) => R): Record<string, R> =>
    Object.fromEntries(Object.entries(record).map(([key, value]) => [key, map(value)]));

/** Стиль `true` логической вариации сопоставляется с пропсом `true`, как аргумент story (`toStoryArg`). */
const toRuleValue = (styleName: string): string | boolean => (styleName === 'true' ? true : styleName);

/**
 * Конфиг темы связанного компонента из CSS-переменных ядра (`resolvePayload` → `relatedComponents`), как
 * `createThemeConfig` прежнего клиента: стили по умолчанию, CSS по каждому стилю каждой вариации и CSS инвариантов.
 * `options` движка — как в конфиге сгенерированного пакета: порядок «инвариант → вариации → пересечения»; список
 * вариаций для сопоставления пересечений по пропсам компонента приходит из базового конфига ядра через `mergeConfig`.
 */
export const createThemeConfig = (values: ResolvedRelatedComponent) => ({
    options: { invariantsFirst: true },
    // INFO: Флаг, включённый по умолчанию, — булево `true`: движок и `resolveRuntimeProps` сравнивают его строго.
    defaults: mapValues(values.defaults, toRuleValue),
    variations: mapValues(values.variations, (styles) => mapValues(styles, (styleValues) => toCSS(styleValues))),
    invariants: toCSS(values.invariants),
});

/**
 * `RuntimeSpec` ядра для `withRuntimeProps` связанного компонента, как правила сгенерированного пакета: правило
 * инварианта (`when: {}`) первым, затем правило на каждый стиль вариации со значениями в порядке вариаций (порядок
 * дерева от клиента) и стилей. Пересечений у связанных компонентов в payload нет.
 */
export const createRuntimeSpec = (runtime: ResolvedRelatedRuntime): RuntimeSpec => {
    const rules: RuntimeRule[] = Object.keys(runtime.invariants).length
        ? [{ when: {}, props: { ...runtime.invariants } }]
        : [];
    Object.entries(runtime.variations).forEach(([variation, byName]) =>
        Object.entries(byName)
            .filter(([, values]) => Object.keys(values).length)
            .forEach(([name, values]) =>
                rules.push({ when: { [variation]: toRuleValue(name) }, props: { ...values } }),
            ),
    );
    return { keys: runtime.keys, rules };
};
