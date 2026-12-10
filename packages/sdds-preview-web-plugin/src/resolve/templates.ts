import { configurationPairTemplates, selectTemplate } from '@sddsjs/design-system-builder-generator/web-mapping';
import type { WebAdapter, WebAdapterStyle } from '@sddsjs/design-system-builder-generator/web-mapping';

export { applyTemplate, webAdapter } from '@sddsjs/design-system-builder-generator/web-mapping';
export type { WebAdapter, WebAdapterEntry } from '@sddsjs/design-system-builder-generator/web-mapping';

/** Компонент → записи `styles` адаптера по конфигурациям. */
export type TemplateIndex = Map<string, Readonly<Record<string, WebAdapterStyle | undefined>>>;

const indexCache = new WeakMap<WebAdapter, TemplateIndex>();

/** Индекс записей адаптера по компоненту; выбор записи по конфигурации — правило `web-mapping`, общее с генератором. */
export const indexTemplates = (adapter: WebAdapter): TemplateIndex => {
    const cached = indexCache.get(adapter);
    if (cached) return cached;

    const index: TemplateIndex = new Map();
    for (const entry of adapter) {
        if (entry.styles && !index.has(entry.name)) index.set(entry.name, entry.styles);
    }
    indexCache.set(adapter, index);
    return index;
};

/**
 * Шаблон пары для конфигурации и выбранных значений вариаций (вариация → значение). Без имени конфигурации (связанные
 * компоненты, payload без `component.configuration`) выбор начинается с `default`, как у генератора.
 */
export const templateFor = (
    index: TemplateIndex,
    component: string,
    property: string,
    param: string,
    selection: Readonly<Record<string, string>> = {},
    configuration?: string,
) => {
    const { base, byVariation } = configurationPairTemplates(index.get(component), configuration, property, param);
    return selectTemplate(base, byVariation, selection);
};
