import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { parseWebPayload } from '../src/payload';
import type { ResolvedRelatedRuntime, WebPreviewRequest } from '../src/protocol';
import { buildRelatedComponents, registry } from '../src/registry';
import { PreviewSurface, storyProps } from '../src/render';
import { apiMeta, findPreconvertedCss, indexMeta } from '../src/resolve';
import { createRuntimeSpec, createThemeConfig } from '../src/themeConfig';

/** Запрос по payload общего формата: компонент, его вариации и свойства, `styles` связанных компонентов. */
const request = (component: Record<string, unknown>, patch: Record<string, unknown> = {}): WebPreviewRequest => {
    const id = component.id as string;
    const parsed = parseWebPayload({
        protocolVersion: 1,
        requestId: 'r-1',
        platform: 'WEB',
        theme: {},
        component: { variations: {}, properties: {}, ...component },
        example: { id: registry[id].stories[0].name, props: {} },
        ...patch,
    });
    if (!parsed.ok) throw new Error(`${parsed.message} at ${parsed.path}`);
    return parsed.request;
};

const literal = (value: string | number) => ({ base: { type: 'literal', value } });

const textField = (variations: Record<string, string>, properties: Record<string, unknown> = {}) =>
    request({ id: 'TextField', variations, properties });

const labelPlacementKey = { values: ['none', 'outer', 'inner'], default: 'outer' };

describe('API-мета: рантайм-пропсы', () => {
    it('labelPlacement у TextField — параметр enum со списком и значением по умолчанию', () => {
        const textFieldMeta = indexMeta(apiMeta).get('TextField')!;
        expect(textFieldMeta.runtimeKeys).toEqual([
            { property: 'labelPlacement', name: 'labelPlacement', ...labelPlacementKey },
        ]);
    });
});

describe('resolvePayload: рантайм-пропсы выбранного компонента', () => {
    it('значение enum уходит в runtimeProps, а не в CSS-переменные и предупреждения', () => {
        const { resolved } = textField(
            { size: 'xs', labelPlacement: 'outer' },
            { labelPlacement: literal('none'), height: literal(40) },
        );

        expect(resolved.runtimeKeys).toEqual({ labelPlacement: labelPlacementKey });
        expect(resolved.runtimeProps).toEqual({ labelPlacement: 'none' });
        expect(Object.values(resolved.componentVariables)).not.toContain('none');
        expect(Object.keys(resolved.componentVariables).some((name) => /label-placement/i.test(name))).toBe(false);
        // Обычное CSS-свойство по-прежнему даёт переменную.
        expect(Object.values(resolved.componentVariables)).toContain('2.5rem');
        expect(resolved.warnings).toEqual([]);
    });

    it('значение вне списка, ссылка на токен и пустое значение не пишутся и предупреждений не дают', () => {
        for (const value of [literal('below'), { base: { type: 'tokenRef', tokenId: 'missing' } }, literal('')]) {
            const { resolved } = textField({}, { labelPlacement: value });
            expect(resolved.runtimeProps).toEqual({});
            expect(resolved.warnings.filter((warning) => warning.path?.includes('labelPlacement'))).toEqual([]);
        }
    });

    it('у компонента без enum в мете рантайм-пропсов нет', () => {
        const { resolved } = request({ id: 'Button', properties: { height: literal(48) } });
        expect(resolved.runtimeKeys).toEqual({});
        expect(resolved.runtimeProps).toEqual({});
    });

    it('строка enum — не CSS старого формата', () => {
        expect(findPreconvertedCss(textField({}, { labelPlacement: literal('none') }).payload)).toBeUndefined();
    });
});

describe('storyProps: _runtimeProps', () => {
    const story = registry.TextField.stories[0];

    it('значение выбранного сочетания перекрывает аргумент вариации', () => {
        const props = storyProps(
            textField({ size: 'xs', labelPlacement: 'outer' }, { labelPlacement: literal('none') }),
            story,
        );
        expect(props.labelPlacement).toBe('outer');
        expect(props).toHaveProperty('_runtimeProps', { labelPlacement: 'none' });
    });

    it('без значения — аргумент одноимённой вариации story, если он в списке', () => {
        expect(storyProps(textField({ labelPlacement: 'inner' }), story)).toHaveProperty('_runtimeProps', {
            labelPlacement: 'inner',
        });
    });

    it('без значения и без допустимого аргумента — default меты', () => {
        expect(storyProps(textField({}), story)).toHaveProperty('_runtimeProps', { labelPlacement: 'outer' });
        expect(storyProps(textField({ labelPlacement: 'below' }), story)).toHaveProperty('_runtimeProps', {
            labelPlacement: 'outer',
        });
    });

    it('story компонента без рантайм-пропсов _runtimeProps не получает', () => {
        const props = storyProps(request({ id: 'Button' }), registry.Button.stories[0]);
        expect(props).not.toHaveProperty('_runtimeProps');
    });
});

const renderSurface = async (req: WebPreviewRequest, componentId = 'TextField') => {
    const onRendered = vi.fn();
    const onCrash = vi.fn();
    render(
        <PreviewSurface
            renderId={1}
            request={req}
            story={registry[componentId].stories[0]}
            onRendered={onRendered}
            onCrash={onCrash}
        />,
    );
    await vi.waitFor(() => expect(onRendered).toHaveBeenCalled());
    expect(onCrash).not.toHaveBeenCalled();
};

describe('TextField в превью', () => {
    it('пересечение xs + outer задаёт none: подпись не отображается', async () => {
        await renderSurface(textField({ size: 'xs', labelPlacement: 'outer' }, { labelPlacement: literal('none') }));
        expect(screen.getByRole('textbox')).toBeInTheDocument();
        expect(screen.queryByText('Label')).toBeNull();
    });

    it('без значения enum подпись снаружи по аргументу вариации', async () => {
        await renderSurface(textField({ size: 'xs', labelPlacement: 'outer' }));
        expect(screen.getByText('Label')).toBeInTheDocument();
    });
});

/** Стили связанного `TextField` в `styles`: вариации `size` и `labelPlacement`, значение enum в стиле `xs`. */
const textFieldStyles = {
    'TextField/size/m': {
        component: 'TextField',
        variation: 'size',
        name: 'm',
        default: true,
        properties: { height: literal(48) },
    },
    'TextField/size/xs': {
        component: 'TextField',
        variation: 'size',
        name: 'xs',
        properties: { height: literal(24), labelPlacement: literal('none') },
    },
    'TextField/labelPlacement/outer': {
        component: 'TextField',
        variation: 'labelPlacement',
        name: 'outer',
        default: true,
        properties: {},
    },
    'TextField/invariants': {
        component: 'TextField',
        invariant: true,
        properties: { labelPlacement: literal('inner') },
    },
};

describe('связанный TextField', () => {
    it('значения enum уходят в runtime конфига, а не в CSS-переменные и предупреждения', () => {
        const { resolved } = request({ id: 'TextFieldGroup' }, { styles: textFieldStyles });
        const related = resolved.relatedComponents.TextField;

        expect(related.runtime).toEqual({
            keys: { labelPlacement: labelPlacementKey },
            variations: {
                size: { m: {}, xs: { labelPlacement: 'none' } },
                labelPlacement: { outer: {} },
            },
            invariants: { labelPlacement: 'inner' },
        });
        expect(Object.values(related.variations.size.xs)).not.toContain('none');
        expect(Object.values(related.invariants)).not.toContain('inner');
        expect(resolved.warnings).toEqual([]);
    });

    it('правила: инвариант первым, затем стили вариаций со значениями по порядку; стиль true — пропс true', () => {
        const runtime: ResolvedRelatedRuntime = {
            keys: { labelPlacement: labelPlacementKey },
            variations: {
                size: { m: {}, xs: { labelPlacement: 'none' } },
                readOnly: { true: { labelPlacement: 'outer' } },
            },
            invariants: { labelPlacement: 'inner' },
        };
        expect(createRuntimeSpec(runtime)).toEqual({
            keys: runtime.keys,
            rules: [
                { when: {}, props: { labelPlacement: 'inner' } },
                { when: { size: 'xs' }, props: { labelPlacement: 'none' } },
                { when: { readOnly: true }, props: { labelPlacement: 'outer' } },
            ],
        });
    });

    it('инвариант под стилем: стиль size: xs перекрывает значение инварианта', async () => {
        const { resolved } = request({ id: 'TextFieldGroup' }, { styles: textFieldStyles });
        const runtime = resolved.relatedComponents.TextField.runtime!;
        const related = buildRelatedComponents({
            TextField: {
                ...resolved.relatedComponents.TextField,
                runtime: { ...runtime, invariants: { labelPlacement: 'outer' } },
            },
        });
        const TextField = related.TextField as React.ComponentType<Record<string, unknown>>;

        render(
            <>
                <TextField label="Снаружи по инварианту" />
                <TextField label="Скрыта стилем" size="xs" />
            </>,
        );
        expect(screen.getByText('Снаружи по инварианту')).toBeInTheDocument();
        expect(screen.queryByText('Скрыта стилем')).toBeNull();
    });

    it('компонент из relatedComponents получает runtimeProps по правилам и defaults', async () => {
        const { resolved } = request({ id: 'TextFieldGroup' }, { styles: textFieldStyles });
        const runtime = resolved.relatedComponents.TextField.runtime!;
        // Без инварианта: подпись снаружи по default меты, на xs — none по правилу стиля.
        const related = buildRelatedComponents({
            TextField: { ...resolved.relatedComponents.TextField, runtime: { ...runtime, invariants: {} } },
        });
        const TextField = related.TextField as React.ComponentType<Record<string, unknown>>;

        render(
            <>
                <TextField label="Снаружи" />
                <TextField label="Скрыта" size="xs" />
            </>,
        );
        expect(screen.getByText('Снаружи')).toBeInTheDocument();
        expect(screen.queryByText('Скрыта')).toBeNull();
    });
});

describe('createThemeConfig', () => {
    it('ставит options движка, как конфиг сгенерированного пакета', () => {
        const config = createThemeConfig({ defaults: {}, variations: {}, invariants: {} } as any);

        expect(config.options).toEqual({ invariantsFirst: true });
    });

    it('флаг, включённый по умолчанию, попадает в defaults булевым true', () => {
        const config = createThemeConfig({
            defaults: { pilled: 'true', size: 'm' },
            variations: {},
            invariants: {},
        } as any);

        expect(config.defaults).toEqual({ pilled: true, size: 'm' });
    });
});
