# Библиотека компонентов для вертикали GIGA SCIENCE

[![license](https://img.shields.io/github/license/salute-developers/plasma)](https://github.com/salute-developers/plasma/blob/master/LICENSE.txt)
[![npm version](https://img.shields.io/npm/v/@salutejs/sdds-giga-science.svg)](https://www.npmjs.com/package/@salutejs/sdds-giga-science)
[![typescript](https://img.shields.io/github/package-json/dependency-version/salute-developers/plasma/dev/typescript)](https://www.typescriptlang.org/)
[![sdds_giga_science](https://img.shields.io/github/package-json/dependency-version/salute-developers/plasma/@sddsjs/sdds_giga_science?filename=packages%2Fsdds-giga-science%2Fpackage.json)](https://www.npmjs.com/package/@sddsjs/sdds_giga_science)

Реализация компонентов для создания веб-приложений.

Компоненты реализованы с помощью [React](https://react.dev/) и поставляются в трёх вариантах:

-   на предсобранном CSS,
-   на [styled-components](https://styled-components.com/)
-   на [emotion](https://emotion.sh/).

## Ссылки

-   [Документация](https://plasma.sberdevices.ru/sdds-giga-science/) — гайды, список компонентов с примерами и API
-   [Подключение в Next.js](https://plasma.sberdevices.ru/sdds-giga-science/next/)
-   [Changelog](https://plasma.sberdevices.ru/changelog/?vertical=GigaScience&platform=React&version=0.1.0)
-   [Задать вопрос или сообщить о проблеме](https://github.com/salute-developers/plasma/issues)

## Установка

Требуются `react` и `react-dom` версии `16.13.1` или выше:

```bash
$ npm install --save react react-dom
$ npm install --save @salutejs/sdds-giga-science @sddsjs/sdds_giga_science
```

Дальнейшие шаги зависят от выбранного [варианта поставки](#варианты-поставки).

Для варианта на styled-components:

```bash
$ npm install --save styled-components@5.3.11
```

Для варианта на emotion:

```bash
$ npm install --save @emotion/styled @emotion/react @emotion/css
```

CSS-вариант дополнительных зависимостей не требует.

## Варианты поставки

> **Примечание:** CSS-вариант является поставкой по умолчанию.

Один и тот же набор компонентов доступен из трёх точек входа:

| Точка входа                                     | Реализация        | Дополнительные зависимости                          |
| ----------------------------------------------- | ----------------- | --------------------------------------------------- |
| `@salutejs/sdds-giga-science`                   | предсобранный CSS | нет                                                 |
| `@salutejs/sdds-giga-science/styled-components` | styled-components | `styled-components@5.3.11`                          |
| `@salutejs/sdds-giga-science/emotion`           | emotion           | `@emotion/styled`, `@emotion/react`, `@emotion/css` |

```jsx
import { Button } from '@salutejs/sdds-giga-science';
// или
import { Button } from '@salutejs/sdds-giga-science/styled-components';
// или
import { Button } from '@salutejs/sdds-giga-science/emotion';
```

## Подключение шрифтов

Типографическая система основана на фирменных шрифтах, они поставляются с CDN.

Добавьте три css-файла внутрь тега `<head>`.

```html
<link rel="stylesheet" href="https://cdn-app.sberdevices.ru/shared-static/0.0.0/styles/SBSansText.0.2.0.css" />
<link rel="stylesheet" href="https://cdn-app.sberdevices.ru/shared-static/0.0.0/styles/SBSansDisplay.0.2.0.css" />
<link rel="stylesheet" href="https://cdn-app.sberdevices.ru/shared-static/0.0.0/styles/SBSansTextMono.0.2.0.css" />
```

## Подключение темы

Тема подключается один раз в корне приложения.

> **Примечание:** Для [Next.js](https://nextjs.org/) — в `pages/_app.tsx`.

Тема включает в себя цветовые и типографические токены.

Доступны светлая и тёмная темы — `sdds_giga_science_default__light` и `sdds_giga_science_default__dark`, а также вариант с акцентным цветом малахит — `sdds_giga_science_malachite__light` и `sdds_giga_science_malachite__dark`.

### Через импорт css-файла

```jsx
import '@sddsjs/sdds_giga_science/css/sdds_giga_science_default__light.css';
```

### Через styled-components

```jsx
import { createGlobalStyle } from 'styled-components';
import { sdds_giga_science_default__light } from '@sddsjs/sdds_giga_science';

const Theme = createGlobalStyle(sdds_giga_science_default__light);

// вызовите <Theme /> в корне приложения
```

### Через emotion

```jsx
import { Global, css } from '@emotion/react';
import { sdds_giga_science_default__light } from '@sddsjs/sdds_giga_science';

const themeStyle = css(sdds_giga_science_default__light);

// вызовите <Global styles={themeStyle} /> в корне приложения
```

Переключение темы в рантайме и подключение через css-модули описаны в [документации](https://plasma.sberdevices.ru/sdds-giga-science/).

## Использование компонентов

```jsx
// App.tsx
import { Button, BodyL } from '@salutejs/sdds-giga-science';
import '@sddsjs/sdds_giga_science/css/sdds_giga_science_default__light.css';

export const App = () => {
    return (
        <>
            <BodyL>Hello, GIGA SCIENCE!</BodyL>
            <Button>Кнопка</Button>
        </>
    );
};
```

Дизайн-токены доступны в виде js-переменных из `@sddsjs/sdds_giga_science`.

```jsx
import { textAccent } from '@sddsjs/sdds_giga_science';

<p style={{ color: textAccent }}>Пример использования токена</p>;
```

## AI-kit

Компоненты для построения AI-интерфейсов — доступны из отдельных точек входа с теми же тремя вариантами поставки:

```jsx
import { Answer } from '@salutejs/sdds-giga-science/ai';
// или
import { Answer } from '@salutejs/sdds-giga-science/ai/styled-components';
// или
import { Answer } from '@salutejs/sdds-giga-science/ai/emotion';
```

## SSR и Next.js

-   Библиотека поддерживает React Server Components (App Router) **только** при **явном** использовании директивы `'use client'` в модулях, импортирующих компоненты.
-   Для CSS-варианта поставки добавьте пакеты в `transpilePackages` в `next.config.js`:

```js
const nextConfig = {
    transpilePackages: ['@salutejs/sdds-giga-science', '@salutejs/plasma-new-hope', '@salutejs/plasma-icons'],
};
```

Подробности — в [гайде по Next.js](https://plasma.sberdevices.ru/sdds-giga-science/next/).

## MCP-сервер для AI-агентов

> **Примечание**: Поддерживаются версии библиотеки начиная с `0.343.0` — нужная указывается параметром `--version`.

Библиотека предоставляет [MCP-сервер](https://plasma.sberdevices.ru/sdds-giga-science/how-to-mcp/) `@salutejs/sdds-mcp` — через него LLM-агент (Claude Code, Cursor и др.) получает актуальную документацию:

-   список компонентов
-   описание props
-   примеры использования
-   токены и гайды.

Сервер работает по `stdio`:

```bash
npx -y @salutejs/sdds-mcp@latest --lib sdds-giga-science
```

Если агент настраивается через конфигурацию, используйте шаблон:

```json
{
    "mcpServers": {
        "sdds-giga-science": {
            "command": "npx",
            "args": ["-y", "@salutejs/sdds-mcp@latest", "--lib", "sdds-giga-science"]
        }
    }
}
```

Подробности и список инструментов — в [гайде по MCP](https://plasma.sberdevices.ru/sdds-giga-science/how-to-mcp/).
