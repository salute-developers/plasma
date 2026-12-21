# Библиотека компонентов для вертикали SDDS BIZCOM

[![license](https://img.shields.io/github/license/salute-developers/plasma)](https://github.com/salute-developers/plasma/blob/master/LICENSE.txt)
[![npm version](https://img.shields.io/npm/v/@salutejs/sdds-bizcom.svg)](https://www.npmjs.com/package/@salutejs/sdds-bizcom)
[![typescript](https://img.shields.io/github/package-json/dependency-version/salute-developers/plasma/dev/typescript)](https://www.typescriptlang.org/)
[![sdds_bizcom](https://img.shields.io/github/package-json/dependency-version/salute-developers/plasma/@sddsjs/sdds_bizcom?filename=packages%2Fsdds-bizcom%2Fpackage.json)](https://www.npmjs.com/package/@sddsjs/sdds_bizcom)

Реализация компонентов для создания веб-приложений.

Компоненты реализованы с помощью [React](https://react.dev/) и поставляются в двух вариантах:

-   на предсобранном CSS,
-   на [styled-components](https://styled-components.com/).

## Ссылки

-   [Документация](https://plasma.sberdevices.ru/sdds-bizcom/) — гайды, список компонентов с примерами и API
-   [Подключение в Next.js](https://plasma.sberdevices.ru/sdds-bizcom/next/)
-   [Changelog](https://plasma.sberdevices.ru/changelog/?vertical=SDDSBizcom&platform=React&version=0.369.0)
-   [Задать вопрос или сообщить о проблеме](https://github.com/salute-developers/plasma/issues)

## Установка

Требуются `react` и `react-dom` версии `16.13.1` или выше:

```bash
$ npm install --save react react-dom
$ npm install --save @salutejs/sdds-bizcom @sddsjs/sdds_bizcom
```

Дальнейшие шаги зависят от выбранного [варианта поставки](#варианты-поставки).

Для варианта на styled-components:

```bash
$ npm install --save styled-components@5.3.11
```

CSS-вариант дополнительных зависимостей не требует.

## Варианты поставки

> **Примечание:** CSS-вариант является поставкой по умолчанию.

Один и тот же набор компонентов доступен из двух точек входа:

| Точка входа                               | Реализация        | Дополнительные зависимости |
| ----------------------------------------- | ----------------- | -------------------------- |
| `@salutejs/sdds-bizcom`                   | предсобранный CSS | нет                        |
| `@salutejs/sdds-bizcom/styled-components` | styled-components | `styled-components@5.3.11` |

```jsx
import { Button } from '@salutejs/sdds-bizcom';
// или
import { Button } from '@salutejs/sdds-bizcom/styled-components';
```

## Подключение шрифтов

Типографическая система основана на фирменных шрифтах, они поставляются с CDN.

Добавьте два css-файла внутрь тега `<head>`.

```html
<link rel="stylesheet" href="https://cdn-app.sberdevices.ru/shared-static/0.0.0/styles/SBSansText.0.2.0.css" />
<link rel="stylesheet" href="https://cdn-app.sberdevices.ru/shared-static/0.0.0/styles/SBSansDisplay.0.2.0.css" />
```

## Подключение темы

Тема подключается один раз в корне приложения.

> **Примечание:** Для [Next.js](https://nextjs.org/) — в `pages/_app.tsx`.

Тема включает в себя цветовые и типографические токены.

Доступны светлая и тёмная темы — `sdds_bizcom_default__light` и `sdds_bizcom_default__dark`.

### Через импорт css-файла

```jsx
import '@sddsjs/sdds_bizcom/css/sdds_bizcom_default__light.css';
```

### Через styled-components

```jsx
import { createGlobalStyle } from 'styled-components';
import { sdds_bizcom_default__light } from '@sddsjs/sdds_bizcom';

const Theme = createGlobalStyle(sdds_bizcom_default__light);

// вызовите <Theme /> в корне приложения
```

Переключение темы в рантайме и подключение через css-модули описаны в [документации](https://plasma.sberdevices.ru/sdds-bizcom/).

## Использование компонентов

```jsx
// App.tsx
import { Button, BodyL } from '@salutejs/sdds-bizcom';
import '@sddsjs/sdds_bizcom/css/sdds_bizcom_default__light.css';

export const App = () => {
    return (
        <>
            <BodyL>Hello, SDDS BIZCOM!</BodyL>
            <Button>Кнопка</Button>
        </>
    );
};
```

Дизайн-токены доступны в виде js-переменных:

Все токены темы доступны из `@sddsjs/sdds_bizcom`.

```jsx
import { textAccent } from '@sddsjs/sdds_bizcom';

<p style={{ color: textAccent }}>Пример использования токена</p>;
```

## AI-kit

Компоненты для построения AI-интерфейсов доступны из отдельных точек входа с теми же двумя вариантами поставки:

```jsx
import { Answer } from '@salutejs/sdds-bizcom/ai';
// или
import { Answer } from '@salutejs/sdds-bizcom/ai/styled-components';
```

## SSR и Next.js

-   Библиотека поддерживает React Server Components (App Router) **только** при **явном** использовании директивы `'use client'` в модулях, импортирующих компоненты.
-   Для CSS-варианта поставки добавьте пакеты в `transpilePackages` в `next.config.js`:

```js
const nextConfig = {
    transpilePackages: ['@salutejs/sdds-bizcom', '@salutejs/plasma-new-hope', '@salutejs/plasma-icons'],
};
```

Подробности — в [гайде по Next.js](https://plasma.sberdevices.ru/sdds-bizcom/next/).

## MCP-сервер для AI-агентов

> **Примечание**: Поддерживаются версии библиотеки начиная с `0.354.0` — нужная указывается параметром `--version`.

Библиотека предоставляет [MCP-сервер](https://plasma.sberdevices.ru/sdds-bizcom/how-to-mcp/) `@salutejs/sdds-mcp` — через него LLM-агент (Claude Code, Cursor и др.) получает актуальную документацию:

-   список компонентов
-   описание props
-   примеры использования
-   токены и гайды.

Сервер работает по `stdio`:

```bash
npx -y @salutejs/sdds-mcp@latest --lib sdds-bizcom
```

Если агент настраивается через конфигурацию, используйте шаблон:

```json
{
    "mcpServers": {
        "sdds-bizcom": {
            "command": "npx",
            "args": ["-y", "@salutejs/sdds-mcp@latest", "--lib", "sdds-bizcom"]
        }
    }
}
```

Подробности и список инструментов — в [гайде по MCP](https://plasma.sberdevices.ru/sdds-bizcom/how-to-mcp/).
