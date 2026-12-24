# Библиотека компонентов для вертикали SDDS SCPL

[![license](https://img.shields.io/github/license/salute-developers/plasma)](https://github.com/salute-developers/plasma/blob/master/LICENSE.txt)
[![npm version](https://img.shields.io/npm/v/@salutejs/sdds-scpl.svg)](https://www.npmjs.com/package/@salutejs/sdds-scpl)
[![typescript](https://img.shields.io/github/package-json/dependency-version/salute-developers/plasma/dev/typescript)](https://www.typescriptlang.org/)
[![sdds_scpl](https://img.shields.io/github/package-json/dependency-version/salute-developers/plasma/@sddsjs/sdds_scpl?filename=packages%2Fsdds-scpl%2Fpackage.json)](https://www.npmjs.com/package/@sddsjs/sdds_scpl)

Реализация компонентов для создания веб-приложений.

Компоненты реализованы с помощью [React](https://react.dev/) и поставляются в варианте на [styled-components](https://styled-components.com/).

## Ссылки

-   [Документация](https://plasma.sberdevices.ru/sdds-scpl/) — гайды, список компонентов с примерами и API
-   [Storybook](https://plasma.sberdevices.ru/sdds-scpl-storybook/)
-   [Задать вопрос или сообщить о проблеме](https://github.com/salute-developers/plasma/issues)

## Установка

Требуются `react` и `react-dom` версии `16.13.1` или выше, `styled-components` версии `5.3.11` и иконки Plasma версии `1.x`:

```bash
$ npm install --save react react-dom
$ npm install --save @salutejs/sdds-scpl @sddsjs/sdds_scpl
$ npm install --save styled-components@5.3.11 @salutejs/plasma-icons@^1
```

## Варианты поставки

| Точка входа           | Реализация        | Дополнительные зависимости |
| --------------------- | ----------------- | -------------------------- |
| `@salutejs/sdds-scpl` | styled-components | `styled-components@5.3.11` |

```jsx
import { Button } from '@salutejs/sdds-scpl';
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

Доступны светлая и тёмная темы — `sdds_scpl_default__light` и `sdds_scpl_default__dark`.

### Через импорт css-файла

```jsx
import '@sddsjs/sdds_scpl/css/sdds_scpl_default__light.css';
```

### Через styled-components

```jsx
import { createGlobalStyle } from 'styled-components';
import { sdds_scpl_default__light } from '@sddsjs/sdds_scpl';

const Theme = createGlobalStyle(sdds_scpl_default__light);

// вызовите <Theme /> в корне приложения
```

Подключение темы описано в [документации](https://plasma.sberdevices.ru/sdds-scpl/).

## Использование компонентов

```jsx
// App.tsx
import { Button, BodyL } from '@salutejs/sdds-scpl';
import '@sddsjs/sdds_scpl/css/sdds_scpl_default__light.css';

export const App = () => {
    return (
        <>
            <BodyL>Hello, SDDS SCPL!</BodyL>
            <Button>Кнопка</Button>
        </>
    );
};
```

Дизайн-токены доступны в виде js-переменных из `@sddsjs/sdds_scpl`:

```jsx
import { textAccent } from '@sddsjs/sdds_scpl';

<p style={{ color: textAccent }}>Пример использования токена</p>;
```

## SSR и Next.js

-   Библиотека поддерживает React Server Components (App Router) **только** при **явном** использовании директивы `'use client'` в модулях, импортирующих компоненты.
-   Добавьте пакеты в `transpilePackages` в `next.config.js`:

```js
const nextConfig = {
    transpilePackages: ['@salutejs/sdds-scpl', '@salutejs/plasma-new-hope', '@salutejs/plasma-icons'],
};
```
