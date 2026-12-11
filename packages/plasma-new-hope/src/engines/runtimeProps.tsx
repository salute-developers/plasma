import React, { forwardRef } from 'react';

/**
 * Правило рантайм-пропсов: если все пары `when` совпали с пропсами компонента
 * (флаговая вариация сравнивается с `true`), ключи из `props` получают свои значения.
 */
export type RuntimeRule = {
    when: Record<string, string | boolean>;
    props: Record<string, string>;
};

/**
 * Рантайм-пропсы компонента: допустимые значения и значение по умолчанию каждого ключа
 * и правила в порядке перекрытия (инвариант, вариации, пересечения).
 */
export type RuntimeSpec = {
    keys: Record<string, { values: readonly string[]; default: string }>;
    rules: readonly RuntimeRule[];
};

// INFO: Та же семантика, что у mergeWithoutNullable движка: null, undefined и пустая строка — значения нет.
const isMissing = (value: unknown) => value === null || value === undefined || value === '';

export const withDefaults = (props: Record<string, unknown>, defaults: Record<string, unknown>) => {
    const merged: Record<string, unknown> = { ...props };

    Object.keys(defaults || {}).forEach((key) => {
        if (isMissing(merged[key])) {
            merged[key] = defaults[key];
        }
    });

    return merged;
};

const matchesRule = (props: Record<string, unknown>, when: RuntimeRule['when']) =>
    Object.entries(when).every(([key, value]) => {
        if (value === true) {
            return props[key] === true;
        }
        if (value === false) {
            return !props[key];
        }

        return props[key] === value;
    });

// INFO: Ключи спецификации — только собственные: `toString` и другие ключи прототипа ключами не считаются.
const isKey = (spec: RuntimeSpec, key: string) => Object.prototype.hasOwnProperty.call(spec.keys, key);

const isAllowed = (spec: RuntimeSpec, key: string, value: unknown): value is string =>
    isKey(spec, key) && typeof value === 'string' && spec.keys[key].values.includes(value);

/**
 * Вычисляет значения рантайм-пропсов компонента.
 *
 * 1. Пропсы дополняются `defaults` конфига.
 * 2. Правила применяются по порядку массива, сработавшее позже перекрывает раннее.
 *    Ключи вне `spec.keys` и значения вне списка игнорируются.
 * 3. Ключ без значения от правил получает значение одноимённого пропа, если оно в списке,
 *    иначе `default`.
 * 4. Поверх — значения, которые потребитель передал в `props._runtimeProps`, если ключ есть в `spec.keys`
 *    и значение входит в его список.
 */
export function resolveRuntimeProps(
    spec: RuntimeSpec,
    props: Record<string, unknown>,
    defaults: Record<string, unknown>,
): Record<string, string> {
    const merged = withDefaults(props, defaults);
    const fromRules: Record<string, string> = {};

    spec.rules.forEach(({ when, props: values }) => {
        if (!matchesRule(merged, when)) {
            return;
        }

        Object.entries(values).forEach(([key, value]) => {
            if (isAllowed(spec, key, value)) {
                fromRules[key] = value;
            }
        });
    });

    const result: Record<string, string> = {};

    Object.keys(spec.keys).forEach((key) => {
        if (Object.prototype.hasOwnProperty.call(fromRules, key)) {
            result[key] = fromRules[key];
            return;
        }

        const fromProp = merged[key];
        result[key] = isAllowed(spec, key, fromProp) ? fromProp : spec.keys[key].default;
    });

    // eslint-disable-next-line no-underscore-dangle
    const consumer = props._runtimeProps;
    if (consumer && typeof consumer === 'object') {
        Object.entries(consumer as Record<string, unknown>).forEach(([key, value]) => {
            if (isAllowed(spec, key, value)) {
                result[key] = value;
            }
        });
    }

    return result;
}

const getDisplayName = (component: React.ComponentType<any>) => component.displayName || component.name || 'Component';

/**
 * Оборачивает компонент ядра: вычисляет рантайм-пропсы по правилам и передаёт их в служебный проп `_runtimeProps`.
 * `ref` пробрасывается, тип компонента сохраняется.
 */
export function withRuntimeProps<C extends React.ComponentType<any>>(
    component: C,
    spec: RuntimeSpec,
    defaults: Record<string, unknown>,
): C {
    const Component = component as React.ComponentType<any>;

    const Wrapped = forwardRef<unknown, Record<string, unknown>>((props, ref) => {
        const runtimeProps = resolveRuntimeProps(spec, props, defaults);

        return <Component {...props} _runtimeProps={runtimeProps} ref={ref} />;
    });

    Wrapped.displayName = `withRuntimeProps(${getDisplayName(Component)})`;

    return (Wrapped as unknown) as C;
}
