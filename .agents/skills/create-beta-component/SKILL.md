---
name: create-beta-component
description: Create a Plasma/SDDS component in the beta group using React, CSS Modules, withBetaConfig, appearance-based configurations, stories, vertical exports, and tests. Use for new beta components and for adding a beta component to a vertical package.
---

# Создание компонента в группе beta

Этот навык описывает создание beta-компонентов по образцам `Input`, `TextField`, `TagsInput` и `Mask`.

Beta не использует прежний `mergeConfig` → `component` и styled-components/Linaria engine. Основа — обычные React-компоненты, CSS Modules, CSS-переменные и явные адаптеры props. Выбор конфигурации выполняется через `withBetaConfig`.

Если пример ниже расходится с актуальным кодом `Input` и `TextField`, сначала уточни текущие соглашения в этих файлах.

## 1. Сначала определи границы ответственности

Перед созданием файлов ответь на три вопроса:

1. **Что является общей UI-механикой?** Разметка, связи доступности, фокус, клавиатурная навигация, слоты и нативное поведение браузера.
2. **Что является сценарием потребителя?** Маскирование, форматирование, поиск, создание элементов, прикладная валидация и хранение состояния.
3. **Что является оформлением?** Размеры, цвета, типографика, appearance и validationState.

Правила:

-   Общую механику реализуй один раз в core-компоненте.
-   Сценарии оставь потребителю или специализированной обёртке.
-   Не создавай вторую копию состояния нативного значения. Сохраняй `value`, `defaultValue`, нативные callbacks и `ref` на реальный HTML-элемент.
-   Потребители используют публичный API core, а не повторно собирают его внутренние `ui/`-части.
-   Не добавляй в публичный компонент возможности только потому, что они есть у базового. Например, TextField исключает API чипов, TagsInput исключает текстовые аффиксы.

Для нового core-примитива или нетривиальной композиции создай ADR `docs/adr/0001-<component>-composition.md`: контекст, границы, схема, альтернативы и последствия. Примеры — ADR Input, TextField, TagsInput и Mask.

## 2. Составь структуру файлов

### Core в plasma-new-hope

`packages/plasma-new-hope/src/components/_beta/<Name>/`:

```text
<Name>/
├── index.ts
├── <Name>.tsx
├── <Name>.types.ts
├── <Name>.tokens.ts
├── <Name>.module.css
├── ui/                         # Только для составных компонентов
├── hooks/                      # Только для переиспользуемой механики
├── tests/
│   └── <Name>.test.tsx         # Поведение в Chromium
└── docs/adr/                   # Для архитектурных решений
    └── 0001-<name>-composition.md
```

Чистую логику выноси из React и проверяй отдельными `*.test.ts`. Не создавай `ui/`, `hooks/` и ADR формально, если компонент маленький.

### Пример и конфигурация

`packages/plasma-new-hope/src/examples/components/_beta/<Name>/`:

```text
<Name>/
├── <Name>.tsx                  # Runtime adapter + публичные типы примера
├── <Name>.config.ts            # appearance, defaults, styles, runtimeProps, meta
├── <Name>.stories.tsx
└── config/
    ├── <Appearance>Size.module.css
    ├── <Appearance>View.module.css
    └── Hint.module.css          # Если hint имеет собственную конфигурацию
```

`src/examples` — не второй core и не пакет для импорта вертикалями. Это эталонный собранный компонент для Storybook и поведенческих тестов.

### Вертикаль

`packages/<vertical>/src/components/_beta/<Name>/`:

```text
<Name>/
├── index.ts
├── <Name>.tsx                  # Adapter вертикали
├── <Name>.config.ts
├── <Name>.module.css           # Дополнительные правила вертикали
├── <Name>.stories.tsx
└── config/
    ├── <Appearance>Size.module.css
    ├── <Appearance>View.module.css
    └── Hint.module.css
```

Вертикаль импортирует core из `@salutejs/plasma-new-hope/beta`, а не из `src/examples` и не из внутренних путей core.

## 3. Реализуй core-компонент

### Публичные типы

В `<Name>.types.ts` описывай только поддерживаемый контракт:

-   Наследуй подходящие HTML-атрибуты или props базового компонента.
-   Через `Omit` исключай неподдерживаемые возможности базового API.
-   Дублируй исключение в runtime: передай `undefined` или не пробрасывай prop, чтобы обход типов через JavaScript не включал скрытую функциональность.
-   Не полагайся на `@internal` для удаления обычных props из публичных типов: директива обрабатывается не во всех версиях TypeScript. Лучше вообще не объявлять такой prop в публичном типе.
-   `_runtimeProps` и `_betaConfig` — служебные каналы адаптеров, а не пользовательский API.
-   Не экспортируй внутренние refs, DOM-элементы, служебные callbacks и UI-части без необходимости.

Пример границы TextField:

```tsx
export type TextFieldProps = Omit<InputProps, 'chips' | 'hidePlaceholderOnChips' | 'indicator'> & {
    hasRequiredIndicator?: boolean;
    requiredIndicatorPlacement?: 'left' | 'right';
    optionalText?: string;
};
```

Внутренний модуль адаптера добавляет служебный канал.

```ts
type TextFieldRuntimeChannel = {
    _runtimeProps?: TextFieldRuntimeProps;
};
type TextFieldAdapterProps = TextFieldProps & TextFieldRuntimeChannel;
```

Публичный компонент и его декларации используют `TextFieldProps`.

### React и поведение

-   Используй `forwardRef` и правильный тип ref-элемента.
-   Деструктурируй служебные props, остальное передавай через `...rest` в предназначенный HTML-элемент.
-   `className`, `style` и ref относятся к основному HTML-элементу; параметры внешнего контейнера передавай через `rootProps`.
-   Сохраняй controlled и uncontrolled режимы нативного элемента.
-   Составные части выноси в `ui/`, механику — в хуки. Не создавай общий хук, пока поведение не повторяется или не требует отдельного тестирования.
-   Render-props должны сохранять встроенную доступность, фокус и клавиатурную навигацию. Кастомный рендер не обязан отключать базовую механику.
-   Для списков используй стабильное значение элемента как key. Не используй отображаемую подпись как идентификатор: она может изменяться и совпадать.

Пример экспорта `index.ts`:

```ts
export { ComponentName } from './ComponentName';
export type { ComponentNameProps } from './ComponentName.types';
export { tokens as componentNameTokens, classes as componentNameClasses } from './ComponentName.tokens';
```

Добавь `export * from './ComponentName';` в `components/_beta/index.ts`. Не добавляй внутренние `ui/`, hooks и служебные типы в публичный barrel.

## 4. Определи CSS-контракт

В `<Name>.tokens.ts`:

-   Используй имена `--sdds-core-<component>-<element>-<property>[-<state>]`.
-   Над каждым публичным токеном добавь Style API аннотацию: `@styleType`, а при необходимости `@styleProp`, `@stylePart`, `@styleState`.
-   Для шести свойств типографики используй общий `@styleProp` и отдельный `@stylePart`.
-   Приватные вычисляемые переменные начинай с `--plasma_private-` или `--sdds-core_private-`, не добавляй их в Style API.
-   `classes` используй для стабильных классов, нужных тестам, обёрткам и внешним селекторам.

В `<Name>.module.css` задавай структуру и адаптацию токенов базового компонента:

```css
.root {
    --sdds-core-input-color: var(--sdds-core-componentname-color);
    --sdds-core-input-border-radius: var(--sdds-core-componentname-border-radius);
    --sdds-core-input-content-padding-inline: var(--sdds-core-componentname-content-padding-inline);
}
```

Правила:

-   Значения цветов, размеров и типографики находятся в конфигах, а не в core CSS.
-   Разделяй `padding-inline` и `padding-block`, а также отступы внешнего поля и содержимого. Не заменяй их одним shorthand, если они изменяются независимо.
-   Нулевые размеры записывай как `0px`: безразмерный ноль может сломать `calc()` при сложении с размерными значениями.
-   Использование `:global` в CSS Modules крайне нежелательно. Допускай его только тогда, когда локальный класс, токен или слот не позволяют оформить нужный узел. Ограничивай область такого селектора и объясняй причину исключения в комментарии.
-   Предпочитай `data-input-part`, стабильные классы и селекторы по структуре компонента вместо поиска по DOM через `closest()`. Передавай конфигурационные классы узлам внутри порталов явно.
-   Проверяй empty/filled/focus/readOnly/disabled и узкую ширину, а не только основной story.

### Скролл и слоты

Если есть прокрутка:

-   Прокручивай только содержимое, а не весь `field`: divider, внешние слоты и декоративные элементы не должны двигаться.
-   Используй нативный скролл, если его можно расположить через layout. Абсолютные `contentAfter`/hint и компенсирующий padding предпочтительнее кастомного JS-scrollbar и контекста.
-   Не скрывай нативный скролл и не дублируй отступы на track и thumb. Отступы track не должны мешать thumb доходить до его границ.
-   Проверь начало, конец и наличие `contentAfter`: активная часть должна доходить до границ track, divider оставаться на месте.

## 5. Создай конфигурации appearance

В `<Name>.config.ts` каждый appearance содержит только необходимые поля:

```ts
export const componentConfigurations = {
    DefaultLabelOuter: {
        defaults: { appearance: 'DefaultLabelOuter', size: 'l', validationState: 'default' },
        styles: { size: defaultOuterSizeStyles, validationState: defaultOuterViewStyles },
        runtimeProps: { labelPlacement: 'outer' },
        meta: {
            sizes: ['xl', 'l', 'm', 's', 'xs'],
            hintPlacements: ['outer'],
        },
    },
} as const;
```

Назначение полей:

-   `defaults` — значения, которые `withBetaConfig` подставляет при `null`, `undefined` или пустой строке.
-   `defaults.appearance` — отметка default appearance. Она должна быть только у одного appearance.
-   `styles` — импортированные CSS Modules, которые adapter самостоятельно применяет к `rootProps.className`.
-   `runtimeProps` — структурное поведение core, например `labelPlacement`.
-   `meta` — ограничения для публичных типов и Storybook; движок их не исполняет.

Разделяй файлы:

-   `Size.module.css` — размеры, отступы, радиусы и полная типографика каждого размера.
-   `View.module.css` — цвета, состояния и validationState.
-   `Hint.module.css` — конфигурация Tooltip hint.

Не создавай отдельные наборы `inner-label`-токенов, если appearance уже выбирает единый набор label-стилей.

### Как работает withBetaConfig

`withBetaConfig`:

1. Выбирает appearance по ключу объекта конфигурации.
2. Применяет defaults.
3. При неизвестном appearance возвращает default appearance.
4. Передаёт adapter `_betaConfig` и `_runtimeProps`.

Он **не вычисляет appearance из size или validationState**, не применяет CSS-классы сам и не исполняет `meta`. Всё это делает adapter и типы.

## 6. Напиши runtime adapter

В `src/examples/.../<Name>.tsx` и в адаптере вертикали:

-   Получи `_betaConfig`, appearance, size, validationState и `rootProps`.
-   Выбери классы из `_betaConfig.styles` и добавь их в `rootProps.className`, сохранив пользовательский класс.
-   Преобразуй публичные props в core props.
-   Передай hint конфигурационный класс отдельно от `rootProps`.
-   Не меняй поведение через CSS, если оно требует другого runtime prop: используй `runtimeProps` конфигурации.

Упрощённый шаблон:

```tsx
const RuntimeAdapter = forwardRef<HTMLInputElement, RuntimeProps>(
    ({ _betaConfig, appearance, size, validationState, rootProps, hint, ...rest }, ref) => (
        <CoreComponent
            {...rest}
            ref={ref}
            hint={hint && { ...hint, _configClassName: hintStyles.hint }}
            rootProps={{
                ...rootProps,
                className: cls(
                    _betaConfig.styles.size[size],
                    _betaConfig.styles.validationState[validationState],
                    rootProps?.className,
                ),
            }}
        />
    ),
);

export const ComponentName = withBetaConfig(RuntimeAdapter, componentConfigurations) as React.ForwardRefExoticComponent<
    React.PropsWithoutRef<ComponentNameProps> & React.RefAttributes<HTMLInputElement>
>;
```

## 7. Ограничь props по appearance

Если размеры и hint различаются между appearance, формируй union на основе конфигурации:

```ts
type ConfigurationProps<Appearance extends keyof typeof componentConfigurations> = {
    size?: typeof componentConfigurations[Appearance]['meta']['sizes'][number];
    hint?: Omit<CoreHint, 'targetPlacement'> & {
        targetPlacement?: typeof componentConfigurations[Appearance]['meta']['hintPlacements'][number];
    };
} & (Appearance extends DefaultAppearance ? { appearance?: Appearance } : { appearance: Appearance });

type StructureProps = {
    [Appearance in keyof typeof componentConfigurations]: ConfigurationProps<Appearance>;
}[keyof typeof componentConfigurations];
```

Публичный тип собирается из core props без служебных каналов, variations и этого union. Проверь:

-   default appearance можно не указывать;
-   остальные appearance обязательны;
-   `label.placement` не дублирует вычисление из appearance;
-   `hint.targetPlacement` и size ограничены выбранным appearance;
-   `_runtimeProps` и `_betaConfig` отсутствуют в публичном типе.

## 8. Добавь Storybook

Story рендерит собранный adapter из `src/examples`, а не голый core.

Обязательные controls зависят от компонента, обычно:

-   `appearance`, `size`, `validationState`;
-   label, optional/required, hint, placeholder;
-   contentBefore/contentAfter, caption/counter/titleCaption;
-   disabled, readOnly и специфичные режимы.

Правила:

-   Внутренние и служебные props скрывай через `disableProps`.
-   Story-only флаги и ширину поля оборачивай в `exampleOnly`.
-   Показывай условные controls только при активном соответствующем режиме, например `chips.containerMaxWidth` только при `singleLine`.
-   Не добавляй `onChange` в controls: действия логируются через Actions, значением управляет story или состояние примера.
-   Не копируй служебные args из appearance вручную без необходимости; если Storybook требует синхронизации, используй `useEffect` и `updateArgs`.
-   Добавляй сценарии переполнения, длинного текста, пустого значения и scroll, а не только короткий default.
-   Кастомный пример делай через существующие render-props, не меняя публичный API ради story.

Заголовок: `_Beta/<Group>/<Name>`.

## 9. Подключи вертикаль

Если компонент нужен не только в Storybook ядра:

1. Создай adapter и конфиги в `packages/<vertical>/src/components/_beta/<Name>/`.
2. Импортируй core и `withBetaConfig` из `@salutejs/plasma-new-hope/beta`.
3. Задай размеры и цвета темы вертикали. Не копируй конфиг ядра без проверки дизайна.
4. Добавь `export * from './<Name>';` в `packages/<vertical>/src/components/_beta/index.ts`.
5. В `<Name>/index.ts` экспортируй компонент, тип и core-токены.
6. Убедись, что в `package.json` вертикали есть `./beta` export, `build:beta`, beta `tsconfig` и Rollup-конфигурация. Если их нет, используй существующий beta-пример пакета, а не создавай отдельную схему сборки.
7. Добавь Storybook и документацию вертикали, если она требуется для остальных beta-компонентов пакета.

Пример экспорта:

```ts
export { ComponentName } from './ComponentName';
export type { ComponentNameProps } from './ComponentName';
export { componentNameTokens } from '@salutejs/plasma-new-hope/beta';
```

## 10. Добавь тесты

### Type-level

В поведенческих тестах примера и API-тестах проверяй:

-   допустимые appearance, size, hint и обязательность appearance;
-   исключённые props через `expectTypeOf<Props>().not.toHaveProperty(...)`;
-   отсутствие служебных `_runtimeProps` и `_betaConfig`;
-   ref, HTML-атрибуты и controlled/uncontrolled примеры;
-   токены и стабильные классы, если они входят в публичный контракт.

Для общего API type-check теста используй `utils/api-tests/src/components/_beta/<Name>/<Name>.api.test.tsx`, импорт из `@salutejs/plasma-new-hope/beta` или из `/beta` вертикали. Подробности — навык `api-test`. Каталог `utils/api-tests/tests/` не редактируй.

### Поведение

В `components/_beta/<Name>/tests/`:

-   `*.test.ts` — чистая логика без браузера;
-   `*.test.tsx` — Chromium через `vitest-browser-react` и `page`/`userEvent`.

Рендери собранный пример из `src/examples/components/_beta`. Проверяй наблюдаемое действие и результат, а не детали реализации:

-   нативные callbacks и значения;
-   controlled/uncontrolled;
-   фокус, ARIA и клавиатурная навигация;
-   disabled/readOnly;
-   создание/удаление элементов и сохранение фокуса;
-   переполнение, scroll, пустое состояние и крайние размеры.

Не дублируй один сценарий в Vitest и Cypress. Поведение — Vitest, визуальные состояния — Cypress snapshots после ручной сверки. Название теста формулируй один раз, без поясняющих комментариев шагов.

## 11. Выполни проверки

Из корня репозитория:

```bash
# Линт ядра
npm run lint --workspace=@salutejs/plasma-new-hope

# Beta JS и declarations
npm run build:beta --workspace=@salutejs/plasma-new-hope
npm run generate:typings --workspace=@salutejs/plasma-new-hope

# Unit-тесты, подставь компонент
npm run unit-tests:run -- ComponentName

# Storybook
npm run storybook:build --workspace=@salutejs/plasma-new-hope

# Сборка изменённых вертикалей вместе с зависимостями и declarations, подставь имя пакета
npx lerna run prepare --scope @salutejs/sdds-cs --include-dependencies

# API type-check после сборки всех изменённых вертикалей
npm run test --workspace=@salutejs/sdds-api-tests
```

Дополнительно проверь в Storybook:

-   каждый appearance и каждый размер;
-   default и validation states;
-   label outer/inner/none, hint, optionalText;
-   пустой/заполненный/focused/readOnly/disabled;
-   узкую ширину, переполнение и scroll;
-   отсутствие исключённых props и лишних controls.

Проверь сгенерированные declarations: в них не должно быть служебных props, которые не предназначены потребителю. Выполни `git diff --check`.

## 12. Частые ошибки

-   Использование прежнего `mergeConfig/component` вместо React + CSS Modules + `withBetaConfig`.
-   Копирование всего API базового компонента без ограничений.
-   Исключение prop только через `Omit`, но проброс его в runtime.
-   Попытка скрыть публичный prop только через `@internal`.
-   Ожидание, что `withBetaConfig` сам применит CSS или вычислит appearance из size.
-   `meta` используется как будто это runtime-правила.
-   Разные значения `defaults.appearance` у нескольких конфигураций.
-   Цвета в Size-конфиге или неполная типографика размера.
-   Скролл всего `field`, из-за которого движется divider.
-   Кастомный scrollbar, хотя нативный можно расположить через absolute-слоты и padding.
-   Отступы и на track, и на thumb, из-за которых thumb не доходит до границ.
-   Storybook проверяет core напрямую, минуя реальный adapter.
-   Публичные типы проверяются без проверки runtime-ограничений.

## Эталонные файлы

-   `packages/plasma-new-hope/src/components/_beta/Input/`
-   `packages/plasma-new-hope/src/components/_beta/TextField/`
-   `packages/plasma-new-hope/src/components/_beta/TagsInput/`
-   `packages/plasma-new-hope/src/components/_beta/Mask/`
-   `packages/plasma-new-hope/src/examples/components/_beta/TextField/`
-   `packages/plasma-new-hope/src/examples/components/_beta/TagsInput/`
-   `packages/sdds-cs/src/components/_beta/Mask/`
-   `packages/plasma-new-hope/src/engines/betaConfig.tsx`
