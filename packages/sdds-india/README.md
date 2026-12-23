# Библиотека компонентов SDDS India

[![npm version](https://img.shields.io/npm/v/@salutejs/sdds-india.svg)](https://www.npmjs.com/package/@salutejs/sdds-india)
[![license](https://img.shields.io/github/license/salute-developers/plasma)](https://github.com/salute-developers/plasma/blob/master/LICENSE.txt)

React-компоненты для веб-приложений Sber India. Токены и темы из DS Builder поставляются в пакете [`@sddsjs/sdds_india`](https://www.npmjs.com/package/@sddsjs/sdds_india).

## Установка

Установите библиотеку и пакет темы в проект с React и React DOM версии `16.13.1` или выше.

```sh
npm install @salutejs/sdds-india @sddsjs/sdds_india
```

## Варианты поставки

| Точка входа                              | Реализация        | Дополнительные зависимости          |
| ---------------------------------------- | ----------------- | ----------------------------------- |
| `@salutejs/sdds-india`                   | Предсобранный CSS | —                                   |
| `@salutejs/sdds-india/styled-components` | styled-components | `styled-components@^5.3.11`         |
| `@salutejs/sdds-india/emotion`           | Emotion           | `@emotion/react`, `@emotion/styled` |

## Шрифты

Подключите стили шрифтов в `<head>` приложения.

```html
<link rel="stylesheet" href="https://cdn-app.sberdevices.ru/shared-static/0.0.0/styles/SBSansText.0.2.0.css" />
<link rel="stylesheet" href="https://cdn-app.sberdevices.ru/shared-static/0.0.0/styles/SBSansDisplay.0.2.0.css" />
<link rel="stylesheet" href="https://cdn-app.sberdevices.ru/shared-static/0.0.0/styles/SBSansTextMono.0.2.0.css" />
```

## Тема и компоненты

Подключите тему один раз в корне приложения. В примере используется светлая тема. Для тёмной подключите `@sddsjs/sdds_india/css/sdds_india_default__dark.css`.

```tsx
import { Button } from '@salutejs/sdds-india';
import '@sddsjs/sdds_india/css/sdds_india_default__light.css';

export const App = () => <Button>Продолжить</Button>;
```

Для переключения темы во время работы приложения доступны экспорты `sdds_india_default__light` и `sdds_india_default__dark`. Их можно подключить через `createGlobalStyle` в styled-components или через `Global` и `css` из Emotion.

Токены доступны из того же пакета.

```tsx
import { textAccent } from '@sddsjs/sdds_india';

export const AccentText = () => <span style={{ color: textAccent }}>Акцентный текст</span>;
```

## AI-kit

Выберите точку входа AI-kit, соответствующую варианту поставки компонентов.

| Реализация        | Точка входа AI-kit                          |
| ----------------- | ------------------------------------------- |
| Предсобранный CSS | `@salutejs/sdds-india/ai`                   |
| styled-components | `@salutejs/sdds-india/ai/styled-components` |
| Emotion           | `@salutejs/sdds-india/ai/emotion`           |

```tsx
import { Answer } from '@salutejs/sdds-india/ai';
```

## Next.js

При использовании App Router импортируйте компоненты в модулях с директивой `'use client'`. Для поставки с предсобранным CSS добавьте пакеты в `transpilePackages` в конфигурации Next.js.

```js
const nextConfig = {
    transpilePackages: ['@salutejs/sdds-india', '@salutejs/plasma-new-hope', '@salutejs/plasma-icons'],
};
```

## Storybook

Из корня репозитория запустите Storybook на порту `7008`.

```sh
npm run storybook --workspace=@salutejs/sdds-india
```

В меню **Theme** можно переключить светлую и тёмную темы. Ссылка на превью Storybook появится в PR после успешной сборки в CI.

[Задать вопрос или сообщить о проблеме](https://github.com/salute-developers/plasma/issues)
