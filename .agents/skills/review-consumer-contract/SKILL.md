---
name: review-consumer-contract
description: Check a Plasma/SDDS change for regressions in what consumers pass to components (items and value identity, markup in render props and slots, public types) with three diff-triggered questions, each answered by a test, and one commit rule. Use before pushing or approving a change in packages/*/src, for a fix from an issue, or when asked what a branch or commit could break for users.
allowed-tools: Glob, Grep, Read, Write, Edit, Bash, Agent
---

# Проверка контракта с потребителем

Компонент не должен ломать то, что приносит пользователь: данные (`items`, `value`), разметку в слотах (`renderItem`, `renderTarget`, `children`, `content*`) и свою версию типов React. Тесты пропускают такие регрессии, когда получают удобные данные: `items` константой, пустые слоты, одну версию типов.

Протокол: **три вопроса по diff, каждое «да» закрывается тестом, и одно правило о коммитах.**

Не входит: внешний вид собственной разметки компонента, токены, доступность, payload колбэков. Это покрывают обычные unit-тесты и снимки Cypress.

## Кто что делает

-   **Автор** (своя ветка перед push): отвечает на вопросы, дописывает тесты, исправляет найденное, делит свои незапушенные коммиты.
-   **Ревьюер** (чужая ветка, коммит или PR): код компонентов и историю не меняет, временные тесты удаляет. Результат — отчёт по шаблону в конце.

## Как работать

1. Запусти самопроверку. Сканер находит в diff места для каждого вопроса, затем идут unit-тесты ядра:
    ```bash
    git fetch origin dev
    npm run check                  # ветка и незакоммиченное: сканер и unit-тесты ядра, секунды
    npm run check -- --types       # плюс API-тесты типов, минуты
    npm run check -- --visual      # плюс Cypress изменённых компонентов на plasma-b2c, нужен Docker
    node scripts/contract/scan.mjs --base <sha>^ --head <sha>   # только сканер, один коммит
    ```
    В конце команда печатает «Осталось сделать»: какого теста не хватает и какой шаг ещё запустить.
2. Сканер пишет «проверь» и перечисляет места. Это кандидаты: «да» или «нет» даёт критерий «Применим, если…» в вопросе. На «нет» объясни одной фразой и иди дальше.
3. На каждое «да» найди или напиши тест из этого вопроса и запусти его.
4. Проверь правило о коммитах.

Сборка пакетов и окружение для тестов описаны в `AGENTS.md` и `CONTRIBUTING.md`.

---

## Вопрос 1. Изменён массив зависимостей эффекта или хука?

Откуда: #3496 — ветки дерева Combobox закрывались при каждом новом `items`.

Применим, если в зависимостях есть значение, которое выводится из массива, объекта или функции из props (например, `filteredItems`), а эффект меняет состояние, заданное пользователем: раскрытые ветки, фокус, скролл, введённый текст.

**Тест (unit, `packages/plasma-new-hope/src/components/<Компонент>/tests/`):** при каждом рендере передаётся новый массив.

```tsx
const createItems = (children = ['A']) => [
    { value: 'g', label: 'Группа', items: children.map((label) => ({ value: label, label })) },
];

it('keeps user state when items get a new reference or new children', async () => {
    const screen = await render(<Combobox treeView items={createItems()} />);
    await page.getByRole('combobox').click();
    await page.getByRole('treeitem', { name: 'Группа', exact: true }).click(); // состояние пользователя

    await screen.rerender(<Combobox treeView items={createItems()} />); // новый массив, то же содержимое
    await expect.element(page.getByRole('treeitem', { name: 'A', exact: true })).toBeVisible();

    await screen.rerender(<Combobox treeView items={createItems(['A', 'B'])} />); // подгрузка
    await expect.element(page.getByRole('treeitem', { name: 'B', exact: true })).toBeVisible();
});
```

Запуск: `npm run unit-tests:run -- <Компонент>`.

## Вопрос 2. Тронут стиль или обработчик на обёртке разметки пользователя?

Откуда: #3497 — Select сжимал разметку в `renderItem` и перехватывал пробел и Enter в `renderTarget`.

Применим, если элемент со стилем или обработчиком содержит в JSX `{renderX(...)}`, `{children}` или `{content…}`. Если это собственный элемент компонента, вопрос не применим.

Что считается ошибкой:

-   обработчик вызывает `preventDefault` или меняет состояние по событиям от вложенных `input`, `textarea`, `button`, `[contenteditable]`;
-   селектор без своего класса достаёт до чужой разметки: `& *`, `& div`, `& span`. Допустимы свой класс, класс известного компонента (`cellClasses.cellRoot`) и `& > *`.

**Тест:** в слот кладётся неудобное содержимое.

```tsx
const slot = (onClear: () => void) => (
    <div style={{ display: 'flex', alignItems: 'center' }}>
        <span data-testid="fixed" style={{ display: 'inline-flex' }}>
            <span style={{ display: 'block', width: 24, height: 24 }} />
        </span>
        <input aria-label="field" />
        <button type="button" aria-label="clear" onClick={onClear}>
            ×
        </button>
        <span style={{ whiteSpace: 'nowrap' }}>Очень длинный текст, который не помещается в ширину</span>
    </div>
);
```

-   **Обработчик → unit:** в `field` вводится `ab cd`, и значение равно `ab cd`; Enter и пробел на `clear` вызывают `onClear`.
-   **Стиль → Cypress** (`<Компонент>.component-test.tsx`, контейнер шириной 260 px): ширина `fixed` равна 24. Если в слоте `Cell`, правый край его `contentRight` не правее пункта списка. Сравнивай край вложенного элемента: корень `Cell` за пункт не выходит.

Перед правкой стиля узнай, зачем правило добавили (`git log -L <строки>:<файл>`), и проверь тестом, что исходный сценарий не сломан.

Запуск Cypress: `PACKAGE_NAME=plasma-b2c COMPONENTS=<Компонент> npm run cy:run`. `Passing` должно совпасть с `Tests`.

## Вопрос 3. Тронут публичный тип?

Откуда: #3479 — тип компонента был неверен на `@types/react` от 18.2.8.

Публичный тип — тип пропсов или сигнатура того, что экспортирует пакет. Служебные подкомпоненты и хуки в папках `ui/` и `hooks/` компонента не в счёт.

Применим, если меняется тип пропсов или сигнатура компонента (`*.types.ts`, `createConditionalComponent`, `forwardRef`) или тип React записан вручную (`ReactElement | null`, `JSX.Element`, `FC`).

**Тест (API, `utils/api-tests/src/components/<Компонент>/`):** на изменённый тип есть проверка. Версии `@types/react` перебирает запуск:

```bash
npm run test --workspace=@salutejs/sdds-api-tests
```

В выводе должен быть раздел «Итог проверки типов», где прошли все версии. Тип, который зависит от версии React, выводи из React, а не записывай литерально. Как писать API-тесты, описано в навыке `api-test`.

---

## Правило. Попутная правка — отдельный коммит со своим тестом

Откуда: #3497 — Select изменён в коммите про Combobox, стили ядра — в коммите `docs`.

-   Если коммит меняет поведение, стили или типы другого компонента, это отдельный коммит `fix` или `feat`, и к нему применяются те же три вопроса.
-   Коммиты `docs`, `chore`, `style`, `test`, `ci`, `build` не меняют код в `packages/*/src`.

Автор делит свои незапушенные коммиты. Ревьюер историю не меняет и пишет в отчёте, как разделить.

---

## Отчёт

Одна строка на сработавший вопрос или правило. Порядок строк: `❌`, затем `⚠️`, затем `✅`.

-   `❌` — тест падает или нужного теста нет.
-   `⚠️` — запустить не удалось. Укажи причину.
-   `✅` — тест прошёл. Ставится только с командой и строкой её результата.

```markdown
## Проверка контракта: <ветка или коммит>

| Что      | Место               | Статус | Доказательство                                 |
| -------- | ------------------- | ------ | ---------------------------------------------- |
| Вопрос 2 | RenderTarget.tsx:37 | ❌     | unit: в поле вместо `ab cd` получилось `abcd`  |
| Вопрос 3 | Select.types.ts     | ⚠️     | API-тесты не запускались: вертикали не собраны |
| Вопрос 1 | Combobox.tsx:353    | ✅     | `unit-tests:run -- Combobox` → `44 passed`     |

### Проблемы

Для каждой `❌`: код потребителя в 3–10 строк, что ожидается, что происходит.

### Временные изменения

Что создавал и что удалил. Вывод `git status --short`.
```
