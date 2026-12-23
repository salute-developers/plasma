# SDDS-OS

Набор компонентов и утилит для создания web-приложений на базе [ReactJS](https://reactjs.org/).

## Использование

Библиотека реализована с помощью:

-   [typescript](https://www.typescriptlang.org/)
-   [styled-components](https://styled-components.com/) (рекомендуем использовать версию `5.3.11`)

Однако их использование **необязательно**!

### Установка зависимостей

```bash
$ npm install --save @salutejs/sdds-os @sddsjs/sdds_os@0.1.1
```

Для работы со `styled-components`, необходимо установить

```bash
$ npm install --save styled-components@5.3.11
```

### Использование компонентов

Все компоненты доступны напрямую из пакета

```jsx
import styled from 'styled-components';
import { Button } from '@salutejs/sdds-os';
import { textAccent } from '@sddsjs/sdds_os';

export const App = () => {
    const StyledP = styled.p`
        color: ${textAccent};
    `;

    return (
        <>
            <Button>Hello, SDDS-OS!</Button>
            <StyledP>Token usage example</StyledP>
        </>
    );
};
```

Так же библиотека поставляет компоненты собранные с помощью `styled-components`

```js
import { Button } from '@salutejs/sdds-os/styled-components';
```

## Подключение шрифтов

Типографическая система основана на фирменных шрифтах.

Для того чтобы шрифт было удобно поставлять в web-приложения, шрифт был загружен на **CDN**

Для использования типографической системы необходимо загрузить два `css` файла в зависимости от используемых шрифтов в теме.

### Create react app

Добавить внутрь тега `head`.

```html
<html>
    <head>
        <link rel="stylesheet" href="https://cdn-app.sberdevices.ru/shared-static/0.0.0/styles/SBSansText.0.2.0.css" />
        <link
            rel="stylesheet"
            href="https://cdn-app.sberdevices.ru/shared-static/0.0.0/styles/SBSansDisplay.0.2.0.css"
        />
        <title>Wep App</title>
    </head>
    <body>
        ...
    </body>
</html>
```

### NextJs

```tsx
import Head from 'next/head';

import { H2, Button } from '@salutejs/sdds-os';

export default function Home() {
    return (
        <>
            <Head>
                <title>Create Next App with sdds-os components</title>
                <link
                    rel="stylesheet"
                    href="https://cdn-app.sberdevices.ru/shared-static/0.0.0/styles/SBSansText.0.2.0.css"
                />
                <link
                    rel="stylesheet"
                    href="https://cdn-app.sberdevices.ru/shared-static/0.0.0/styles/SBSansDisplay.0.2.0.css"
                />
            </Head>
            <div>
                <main>
                    <div>
                        <H2> Salute </H2>
                        <Button text="Hello" />
                    </div>
                </main>
            </div>
        </>
    );
}
```

## Подключение темы

Доступен тенант `default` со светлой и тёмной темами — `sdds_os_default__light` и `sdds_os_default__dark`.

Точкой входа является корень приложения:

-   Если вы используете [Create React App](https://create-react-app.dev), делайте вызов внутри `src/index.tsx`.
-   Если вы используете [Next.js](https://nextjs.org/), создайте файл `pages/_app.tsx` и подключите стили в нем.

### CSS

Возможные дополнительные настройки bundle tools для проекта:

<ul>
    <li>
        <a href="https://webpack.js.org/loaders/css-loader/">webpack + css</a>
    </li>
    <li>
        <a href="https://vite.dev/guide/features.html#css-pre-processors">vite</a>
    </li>
</ul>

В файле, где происходит подключение всех стилей, например `index.css`

```css
@import '@sddsjs/sdds_os/css/sdds_os_default__dark.css';
```

```jsx
import React from 'react';
import { Button, BodyL } from '@salutejs/sdds-os';

import 'index.css';

const App = () => {
    return (
        <>
            <BodyL>Hello world</BodyL>
            <Button text="This is themed button" />
        </>
    );
};

export default App;
```

### Styled-components

```jsx
import React from 'react';
import { createGlobalStyle } from 'styled-components';
import { Button, BodyL } from '@salutejs/sdds-os/styled-components';
import { sdds_os_default__light } from '@sddsjs/sdds_os';

const Theme = createGlobalStyle(sdds_os_default__light);

const App = () => {
    return (
        <>
            <Theme />
            <BodyL>Hello SDDS-OS</BodyL>
            <Button text="This is themed button" />
        </>
    );
};

export default App;
```

## Токены

Все `css` токены завернуты в `js` переменные для более удобного доступа:

```js
/** Основной цвет текста */
export const textPrimary = 'var(--text-primary, #F5F5F5)';
/** Основной фон */
export const backgroundPrimary = 'var(--background-primary, #000000)';
```

### Способы подключения

```tsx
import { textPrimary, h5 } from '@sddsjs/sdds_os';
```

### Использование

```jsx
import React from 'react';
import styled from 'styled-components';
import { textAccent, backgroundPrimary, textL } from '@sddsjs/sdds_os';

const AppStyled = styled.div`
    padding: 2rem;
    color: ${textAccent};
    background-color: ${backgroundPrimary};
`;

const Container = styled.div`
    ${textL};
    margin: 1rem;
`;

const App = () => {
    return (
        <AppStyled>
            <Container>
                <span>Hello world</span>
            </Container>
        </AppStyled>
    );
};

export default App;
```

## Типографика

Рекомендуем использовать типографические компоненты, которые поставляет библиотека.

```ts
import { BodyL, DsplL, H3 } from '@salutejs/sdds-os';
```

### Токены типографики на примере компонента `DsplL`

Так же в пакете есть типографические токены, для случаев, когда необходимо точечно применить типографику к контейнеру.

```tsx
import { CSSObject } from 'styled-components';

export const dsplL = ({
    fontFamily: 'var(--plasma-typo-dspl-l-font-family)',
    fontSize: 'var(--plasma-typo-dspl-l-font-size)',
    fontStyle: 'var(--plasma-typo-dspl-l-font-style)',
    fontWeight: 'var(--plasma-typo-dspl-l-font-weight)',
    letterSpacing: 'var(--plasma-typo-dspl-l-letter-spacing)',
    lineHeight: 'var(--plasma-typo-dspl-l-line-height)',
} as unknown) as CSSObject;
```

## Миграция

### Токены и темы переехали

> **Риск несогласованности дизайн системы.** Если остаться на старых зависимостях, тема и токены в вашем проекте перестанут совпадать с макетами: появится рассинхрон между дизайном и кодом.

Начиная с версии `@salutejs/sdds-os@0.50.0` библиотека берёт токены и темы из нового пакета — **`@sddsjs/sdds_os`**.

#### Почему

Мы закончили интеграцию вертикали с сервисом **DS Builder**.

Теперь тема и токены синхронизируются с ним, а новый пакет — это актуальное состояние темы в коде.

Чтобы получать это состояние, нужно перейти на новую зависимость.

#### Что изменилось

> **Важно!** Импорты компонентов не меняются: `@salutejs/sdds-os` и `@salutejs/sdds-os/styled-components`.

|                          | Было                                          | Стало                                             |
| ------------------------ | --------------------------------------------- | ------------------------------------------------- |
| Пакет с темой и токенами | `@salutejs-ds/sdds_os`                        | `@sddsjs/sdds_os`                                 |
| Названия тем             | `sdds_os__light`, `sdds_os__dark`             | `sdds_os_default__light`, `sdds_os_default__dark` |
| CSS-файлы темы           | `@salutejs-ds/sdds_os/css/sdds_os__light.css` | `@sddsjs/sdds_os/css/sdds_os_default__light.css`  |
| Токены                   | `@salutejs-ds/sdds_os`                        | `@sddsjs/sdds_os`                                 |

#### Как перейти

##### 1. Установить новый пакет

```bash
npm install --save @salutejs/sdds-os @sddsjs/sdds_os
```

##### 2. Обновить подключение темы

**styled-components**

```diff
- import { sdds_os__light, sdds_os__dark } from '@salutejs-ds/sdds_os';
+ import { sdds_os_default__light, sdds_os_default__dark } from '@sddsjs/sdds_os';

- const LightTheme = createGlobalStyle(sdds_os__light);
- const DarkTheme = createGlobalStyle(sdds_os__dark);
+ const LightTheme = createGlobalStyle(sdds_os_default__light);
+ const DarkTheme = createGlobalStyle(sdds_os_default__dark);
```

**CSS**

```diff
- import '@salutejs-ds/sdds_os/css/sdds_os__light.css';
+ import '@sddsjs/sdds_os/css/sdds_os_default__light.css';
```

##### 3. Обновить импорты токенов

Меняется только название пакета, все токены темы, включая типографические, по-прежнему импортируются из одного места.

```diff
- import { textAccent, backgroundPrimary, textL } from '@salutejs-ds/sdds_os';
+ import { textAccent, backgroundPrimary, textL } from '@sddsjs/sdds_os';
```
