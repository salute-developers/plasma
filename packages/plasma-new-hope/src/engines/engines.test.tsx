import React from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { css as scCss } from 'styled-components';
import { css as emotionCss } from '@emotion/react';

import { component, mergeConfig } from './common';
import { _component as emotionComponent } from './emotion';
import { _component as linariaComponent } from './linaria';
import { _component as scComponent } from './styled-components';
import type { ComponentConfig } from './types';

type LayoutProps = { size?: string; chipView?: string; children?: React.ReactNode; 'data-testid'?: string };

// INFO: Раскладка передаёт корню только size, chipView корню не достаётся.
const layout = (Root: React.FunctionComponent<any>) => ({ size, chipView, children, ...rest }: LayoutProps) => (
    <Root size={size} {...rest}>
        {children}
    </Root>
);

// INFO: Новые правила движка включаются настройками `options`: порядок — генератором, список вариаций, которые
// INFO: раскладка не передаёт корню, — базовым конфигом ядра. По умолчанию тесты проверяют сведённый конфиг.
const GENERATED = { options: { invariantsFirst: true, intersectionsByComponentProps: ['chipView'] } };
// INFO: Конфиг, написанный вручную, флагов не содержит вовсе.
const HANDWRITTEN = {};

const makeConfig = (style: any, name = 'Test', flags: Partial<ComponentConfig> = GENERATED): ComponentConfig =>
    (({
        ...flags,
        name,
        tag: 'div',
        layout,
        base: '',
        variations: {
            size: { css: '' },
            chipView: { css: '' },
        },
        defaults: { size: 'm' },
        intersections: [{ size: 'xs', chipView: 'secondary', style }],
    } as unknown) as ComponentConfig);

const getVar = (testId: string, name: string) =>
    getComputedStyle(document.querySelector(`[data-testid="${testId}"]`) as Element)
        .getPropertyValue(name)
        .trim();

describe('engines: intersections', () => {
    it('component() сопоставляет пересечение с пропсом, который раскладка не передаёт корню', async () => {
        const Comp = component(makeConfig(scCss`--test-intersection: 1px;`) as any) as any;

        await render(<Comp data-testid="root" size="xs" chipView="secondary" />);

        expect(getVar('root', '--test-intersection')).toBe('1px');
    });

    it('component() учитывает defaults при сопоставлении', async () => {
        const config = makeConfig(scCss`--test-intersection: 2px;`);
        config.defaults = { size: 'xs' };
        const Comp = component(config as any) as any;

        await render(<Comp data-testid="root" size="" chipView="secondary" />);

        expect(getVar('root', '--test-intersection')).toBe('2px');
    });

    it('component() не применяет пересечение, если сочетание не совпало', async () => {
        const Comp = component(makeConfig(scCss`--test-intersection: 3px;`) as any) as any;

        await render(<Comp data-testid="root" size="m" chipView="secondary" />);

        expect(getVar('root', '--test-intersection')).toBe('');
    });

    it('пересечения по-прежнему сопоставляются с пропсами корня', async () => {
        // INFO: Раскладка сама передаёт корню значение, которого нет в пропсах компонента.
        const config = makeConfig(scCss`--test-intersection: 4px;`);
        config.layout = (Root: React.FunctionComponent<any>) => (props: any) => (
            <Root {...props} chipView="secondary" />
        );
        const Comp = component(config as any) as any;

        await render(<Comp data-testid="root" size="xs" />);

        expect(getVar('root', '--test-intersection')).toBe('4px');
    });

    it('корень вложенного компонента сопоставляет пересечения со своими пропсами', async () => {
        const Inner = component(makeConfig(scCss`--test-inner: 1px;`, 'Inner') as any) as any;
        const Outer = component(makeConfig(scCss`--test-outer: 1px;`, 'Outer') as any) as any;

        await render(
            <Outer data-testid="outer" size="xs" chipView="secondary">
                <Inner data-testid="inner" size="m" chipView="default" />
            </Outer>,
        );

        expect(getVar('outer', '--test-outer')).toBe('1px');
        expect(getVar('inner', '--test-inner')).toBe('');
    });

    it('вложенный компонент того же вида не читает пропсы внешнего', async () => {
        const Comp = component(makeConfig(scCss`--test-same: 1px;`) as any) as any;

        await render(
            <Comp data-testid="outer" size="m">
                <Comp data-testid="inner" size="xs" chipView="secondary" />
            </Comp>,
        );

        expect(
            getComputedStyle(document.querySelector('[data-testid="inner"]') as Element)
                .getPropertyValue('--test-same')
                .trim(),
        ).toBe('1px');
        // INFO: Переменная наследуется вниз, поэтому у внешнего проверяем, что своего значения нет.
        expect(getVar('outer', '--test-same')).toBe('');
    });

    it('порядок применения: пересечение перекрывает инвариант', async () => {
        const config = makeConfig(scCss`--test-order: intersection;`);
        config.invariants = scCss`--test-order: invariant;`;
        const Comp = component(config as any) as any;

        await render(<Comp data-testid="root" size="xs" chipView="secondary" />);

        expect(getVar('root', '--test-order')).toBe('intersection');
    });

    it('порядок применения: стиль вариации перекрывает инвариант', async () => {
        const config = makeConfig(scCss`--test-unused: 0;`) as any;
        config.variations.size = { css: '', xs: scCss`--test-order: variation;` };
        config.invariants = scCss`--test-order: invariant;`;
        const Comp = component(config) as any;

        await render(<Comp data-testid="root" size="xs" />);

        expect(getVar('root', '--test-order')).toBe('variation');
        await render(<Comp data-testid="other" size="m" />);
        expect(getVar('other', '--test-order')).toBe('invariant');
    });
});

describe('engines: конфиг без флагов работает как до их появления', () => {
    it('пересечение по пропу, который раскладка не передаёт корню, не применяется', async () => {
        const Comp = component(makeConfig(scCss`--test-intersection: 5px;`, 'Old', HANDWRITTEN) as any) as any;

        await render(<Comp data-testid="root" size="xs" chipView="secondary" />);

        expect(getVar('root', '--test-intersection')).toBe('');
    });

    it('пересечение по пропсам корня применяется', async () => {
        const config = makeConfig(scCss`--test-intersection: 6px;`, 'Old', HANDWRITTEN);
        config.layout = (Root: React.FunctionComponent<any>) => (props: any) => <Root {...props} />;
        const Comp = component(config as any) as any;

        await render(<Comp data-testid="root" size="xs" chipView="secondary" />);

        expect(getVar('root', '--test-intersection')).toBe('6px');
    });

    it('инвариант перекрывает вариацию и пересечение', async () => {
        const config = makeConfig(scCss`--test-order: intersection;`, 'Old', HANDWRITTEN) as any;
        config.layout = (Root: React.FunctionComponent<any>) => (props: any) => <Root {...props} />;
        config.variations.size = { css: '', xs: scCss`--test-order: variation;` };
        config.invariants = scCss`--test-order: invariant;`;
        const Comp = component(config) as any;

        await render(<Comp data-testid="root" size="xs" chipView="secondary" />);

        expect(getVar('root', '--test-order')).toBe('invariant');
    });

    it('emotion: инвариант перекрывает вариацию', async () => {
        const config = makeConfig(emotionCss``, 'Old', HANDWRITTEN) as any;
        config.variations.size = { css: '', xs: emotionCss`--test-order: variation;` };
        config.invariants = emotionCss`--test-order: invariant;`;
        const Root = emotionComponent(config) as any;

        await render(<Root data-testid="root" size="xs" />);

        expect(getVar('root', '--test-order')).toBe('invariant');
    });

    it('linaria: класс инварианта последним', async () => {
        const config = makeConfig('intersection-class', 'Old', HANDWRITTEN) as any;
        config.base = 'base-class';
        config.invariants = 'invariant-class';
        const Root = linariaComponent(config) as any;

        await render(<Root data-testid="root" size="xs" chipView="secondary" />);

        const classes = Array.from(document.querySelector('[data-testid="root"]')?.classList ?? []);
        expect(classes.indexOf('invariant-class')).toBeGreaterThan(classes.indexOf('intersection-class'));
    });
});

describe('engines: конфиг без флагов, emotion и контекст', () => {
    it('emotion: без контекста пересечение по пропу, которого нет у корня, не применяется', async () => {
        const Root = emotionComponent(makeConfig(emotionCss`--engine-old: 1px;`, 'Old', HANDWRITTEN)) as any;

        await render(<Root data-testid="root" size="xs" />);

        expect(getVar('root', '--engine-old')).toBe('');
    });
});

describe('engines: список вариаций intersectionsByComponentProps', () => {
    it('пара с ключом вне списка сравнивается только со значением корня', async () => {
        // INFO: Как hintView у TextField без подсказки: раскладка не передала проп, но он не в списке.
        const config = makeConfig(scCss`--test-intersection: 11px;`, 'Test', {
            options: { invariantsFirst: true, intersectionsByComponentProps: ['other'] },
        });
        const Comp = component(config as any) as any;

        await render(<Comp data-testid="root" size="xs" chipView="secondary" />);

        expect(getVar('root', '--test-intersection')).toBe('');
    });

    it('значение не массив (прежнее true) — как без списка', async () => {
        const config = makeConfig(scCss`--test-intersection: 12px;`, 'Test', {
            options: { invariantsFirst: true, intersectionsByComponentProps: true as any },
        });
        const Comp = component(config as any) as any;

        await render(<Comp data-testid="root" size="xs" chipView="secondary" />);

        expect(getVar('root', '--test-intersection')).toBe('');
    });

    it('второй корень получает пересечения только по своим пропсам', async () => {
        // INFO: Как обёртка чипа TextField: второму корню раскладка передаёт только chipView.
        // INFO: padding не наследуется, поэтому стиль пересечения у чипа виден только если он применён к нему самому.
        const config = makeConfig(scCss`padding-left: 13px;`) as any;
        config.layout = (Root: React.FunctionComponent<any>) => ({ size, chipView, ...rest }: any) => (
            <Root size={size} {...rest}>
                <Root data-testid="chip" chipView={chipView} />
            </Root>
        );
        const Comp = component(config) as any;

        await render(<Comp data-testid="root" size="xs" chipView="secondary" />);

        expect(getVar('root', 'padding-left')).toBe('13px');
        expect(getVar('chip', 'padding-left')).toBe('0px');
    });

    it('mergeConfig сводит options по ключам: список базового конфига сохраняется', () => {
        const base = makeConfig('', 'Base', { options: { intersectionsByComponentProps: ['chipView'] } });
        const merged = mergeConfig(base as any, { options: { invariantsFirst: true } } as any);

        expect(merged.options).toEqual({ invariantsFirst: true, intersectionsByComponentProps: ['chipView'] });
    });
});

describe('engines: значение корня важнее пропа компонента', () => {
    it('явный undefined от раскладки — решение раскладки: пересечение не срабатывает от пропа компонента', async () => {
        const config = makeConfig(scCss`--test-intersection: 9px;`) as any;
        config.layout = (Root: React.FunctionComponent<any>) => ({ chipView, ...rest }: any) => (
            <Root {...rest} chipView={undefined} />
        );
        const Comp = component(config) as any;

        await render(<Comp data-testid="root" size="xs" chipView="secondary" />);

        expect(getVar('root', '--test-intersection')).toBe('');
    });

    it('пересечение не срабатывает, если раскладка отдала корню другое значение', async () => {
        // INFO: Как у Progress: потребитель передал valuePlacement="top", а корню ушло вычисленное "right".
        const config = makeConfig(scCss`--test-intersection: 7px;`) as any;
        config.intersections = [{ size: 'm', chipView: 'top', style: scCss`--test-intersection: 7px;` }];
        config.layout = (Root: React.FunctionComponent<any>) => ({ chipView, ...rest }: any) => (
            <Root {...rest} chipView={chipView === 'top' ? 'right' : chipView} />
        );
        const Comp = component(config) as any;

        await render(<Comp data-testid="root" size="m" chipView="top" />);

        expect(getVar('root', '--test-intersection')).toBe('');
    });
});

describe('engines: _component с контекстом пропсов', () => {
    const cases = [
        { name: 'styled-components', make: scComponent, style: scCss`--engine-var: 1px;` },
        { name: 'emotion', make: emotionComponent, style: emotionCss`--engine-var: 1px;` },
    ];

    cases.forEach(({ name, make, style }) => {
        it(`${name}: пересечение по пропсам из контекста`, async () => {
            const Context = React.createContext<Record<string, any> | null>(null);
            const Root = make(makeConfig(style), Context) as any;

            await render(
                <Context.Provider value={{ size: 'xs', chipView: 'secondary' }}>
                    <Root data-testid="root" size="xs" />
                </Context.Provider>,
            );

            expect(getVar('root', '--engine-var')).toBe('1px');
        });

        it(`${name}: без контекста — по пропсам корня`, async () => {
            const Root = make(makeConfig(style)) as any;

            await render(<Root data-testid="root" size="xs" chipView="secondary" />);

            expect(getVar('root', '--engine-var')).toBe('1px');
        });
    });

    it('linaria: класс пересечения по пропсам из контекста', async () => {
        const Context = React.createContext<Record<string, any> | null>(null);
        const Root = linariaComponent(makeConfig('intersection-class'), Context) as any;

        await render(
            <Context.Provider value={{ size: 'xs', chipView: 'secondary' }}>
                <Root data-testid="root" size="xs" />
            </Context.Provider>,
        );

        expect(document.querySelector('[data-testid="root"]')?.classList.contains('intersection-class')).toBe(true);
    });

    it('linaria: с invariantsFirst класс инварианта сразу после base', async () => {
        const config = makeConfig('intersection-class') as any;
        config.base = 'base-class';
        config.invariants = 'invariant-class';
        const Root = linariaComponent(config) as any;

        await render(<Root data-testid="root" size="xs" chipView="secondary" />);

        const classes = Array.from(document.querySelector('[data-testid="root"]')?.classList ?? []);
        expect(classes.indexOf('invariant-class')).toBe(classes.indexOf('base-class') + 1);
    });

    it('linaria: без совпадения класса нет', async () => {
        const Context = React.createContext<Record<string, any> | null>(null);
        const Root = linariaComponent(makeConfig('intersection-class'), Context) as any;

        await render(
            <Context.Provider value={{ size: 'm', chipView: 'secondary' }}>
                <Root data-testid="root" size="m" />
            </Context.Provider>,
        );

        expect(document.querySelector('[data-testid="root"]')?.classList.contains('intersection-class')).toBe(false);
    });
});
