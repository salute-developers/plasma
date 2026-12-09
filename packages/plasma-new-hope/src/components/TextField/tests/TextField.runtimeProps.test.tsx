import React from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { css } from 'styled-components';
import { component, mergeConfig, withRuntimeProps } from 'src/engines';
import type { RuntimeSpec } from 'src/engines';
import { config } from 'src/examples/components/TextField/TextField.config';

import { textFieldConfig } from '../TextField';
import { classes } from '../TextField.tokens';

// INFO: CSS вариации labelPlacement помечается переменной, чтобы проверить, что корень получил вариацию.
// INFO: Настройки движка, которые генератор DS Builder ставит в `options` конфига, — только новый порядок;
// INFO: список вариаций для сопоставления по пропсам компонента (`chipView`) приходит из базового конфига ядра.
const testConfig = {
    ...config,
    options: { invariantsFirst: true },
    variations: {
        ...config.variations,
        labelPlacement: {
            ...config.variations.labelPlacement,
            outer: css`
                --test-label-placement: outer;
            `,
            inner: css`
                ${config.variations.labelPlacement.inner};
                --test-label-placement: inner;
            `,
        },
    },
    intersections: [
        {
            size: 'xs',
            chipView: 'secondary',
            style: css`
                --test-intersection: chip-view;
            `,
        },
        {
            size: 'm',
            hintView: 'default',
            style: css`
                --test-hint-intersection: hint-view;
            `,
        },
    ],
};

const mergedConfig = mergeConfig(textFieldConfig, testConfig);
const TextField = component(mergedConfig) as React.FunctionComponent<any>;

const runtimeSpec: RuntimeSpec = {
    keys: { labelPlacement: { values: ['none', 'outer', 'inner'], default: 'outer' } },
    rules: [{ when: { size: 'xs', labelPlacement: 'outer' }, props: { labelPlacement: 'none' } }],
};
const GeneratedTextField = withRuntimeProps(TextField, runtimeSpec, mergedConfig.defaults) as React.FunctionComponent<
    any
>;

const getRoot = () => document.querySelector('[data-testid="field"]')?.closest('[data-root]') as HTMLElement;
const getVar = (name: string) => getComputedStyle(getRoot()).getPropertyValue(name).trim();
const findLabel = () => Array.from(document.querySelectorAll('label')).find((node) => node.textContent === 'Подпись');

describe('TextField: _runtimeProps', () => {
    it('none при вариации outer: подписи нет, корень получает вариацию outer', async () => {
        await render(
            <TextField
                data-testid="field"
                size="m"
                label="Подпись"
                labelPlacement="outer"
                _runtimeProps={{ labelPlacement: 'none' }}
            />,
        );

        expect(findLabel()).toBeUndefined();
        expect(getVar('--test-label-placement')).toBe('outer');
        expect(getRoot().classList.contains(classes.outerLabelPlacement)).toBe(false);
    });

    it('outer по каналу при вариации inner: подпись снаружи, CSS вариации inner', async () => {
        await render(
            <TextField
                data-testid="field"
                size="m"
                label="Подпись"
                labelPlacement="inner"
                _runtimeProps={{ labelPlacement: 'outer' }}
            />,
        );

        expect(findLabel()).toBeDefined();
        expect(getVar('--test-label-placement')).toBe('inner');
        expect(getRoot().classList.contains(classes.outerLabelPlacement)).toBe(true);
        expect(getRoot().classList.contains(classes.innerLabelPlacement)).toBe(false);
    });

    it('inner на xs по каналу: внутренняя подпись отображается', async () => {
        await render(
            <TextField
                data-testid="field"
                size="xs"
                label="Подпись"
                labelPlacement="inner"
                _runtimeProps={{ labelPlacement: 'inner' }}
            />,
        );

        expect(findLabel()).toBeDefined();
        expect(getRoot().classList.contains(classes.innerLabelPlacement)).toBe(true);
        expect(getVar('--test-label-placement')).toBe('inner');
    });

    it('xs + inner без канала: как раньше, внутренней подписи нет и корень без вариации', async () => {
        await render(<TextField data-testid="field" size="xs" label="Подпись" labelPlacement="inner" />);

        expect(findLabel()).toBeUndefined();
        expect(getRoot().classList.contains(classes.innerLabelPlacement)).toBe(false);
        expect(getVar('--test-label-placement')).toBe('');
    });

    it('m + inner без канала: внутренняя подпись, как раньше', async () => {
        await render(<TextField data-testid="field" size="m" label="Подпись" labelPlacement="inner" />);

        expect(findLabel()).toBeDefined();
        expect(getRoot().classList.contains(classes.innerLabelPlacement)).toBe(true);
    });

    it('пересечение с chipView, которого корень не получает, применяется', async () => {
        await render(<TextField data-testid="field" size="xs" chipView="secondary" />);

        expect(getVar('--test-intersection')).toBe('chip-view');
    });

    it('список ядра переживает mergeConfig с options генератора', () => {
        expect(mergedConfig.options).toEqual({ invariantsFirst: true, intersectionsByComponentProps: ['chipView'] });
    });

    it('пересечение по hintView без подсказки не применяется: раскладка не передаёт проп, его нет в списке', async () => {
        await render(<TextField data-testid="field" size="m" hintView="default" />);

        expect(getVar('--test-hint-intersection')).toBe('');
    });

    it('withRuntimeProps: правило пересечения xs + outer даёт none, корень остаётся outer', async () => {
        await render(<GeneratedTextField data-testid="field" size="xs" label="Подпись" labelPlacement="outer" />);

        expect(findLabel()).toBeUndefined();
        expect(getVar('--test-label-placement')).toBe('outer');
    });

    it('withRuntimeProps: без сработавшего правила поведение берётся из вариации', async () => {
        await render(<GeneratedTextField data-testid="field" size="xs" label="Подпись" labelPlacement="inner" />);

        expect(findLabel()).toBeDefined();
        expect(getRoot().classList.contains(classes.innerLabelPlacement)).toBe(true);
    });
});
