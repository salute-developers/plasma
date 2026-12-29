# SDDS Colors

[![license](https://img.shields.io/github/license/salute-developers/plasma)](https://github.com/salute-developers/plasma/blob/master/LICENSE.txt)
[![npm version](https://img.shields.io/npm/v/@sddsjs/sdds-colors.svg)](https://www.npmjs.com/package/@sddsjs/sdds-colors)
[![typescript](https://img.shields.io/github/package-json/dependency-version/salute-developers/plasma/dev/typescript)](https://www.typescriptlang.org/)

Единая цветовая палитра SDDS в цветовом пространстве OKLCH.

## Установка

```bash
npm install @sddsjs/sdds-colors
```

## Использование

Импортируйте объект `palette` и выберите в `palette.base` цветовую шкалу и ступень. Чем больше номер ступени, тем темнее оттенок.

```js
import { palette } from '@sddsjs/sdds-colors';

const accent = palette.base.violet[500]; // 'oklch(62.64% 0.2144 288.03)'
const background = palette.base.gray[125]; // 'oklch(95.21% 0 0)'
```

Каждое значение — готовая CSS-строка. Например, так можно задать цвета метки с помощью [styled-components](https://styled-components.com/).

```tsx
import styled from 'styled-components';
import { palette } from '@sddsjs/sdds-colors';

export const Label = styled.span`
    color: ${palette.base.violet[900]};
    background-color: ${palette.base.violet[100]};
`;
```

Оттенки палитры остаются одинаковыми в светлой и тёмной темах. Если цвет элемента должен меняться вместе с темой, используйте цветовые токены вашей дизайн-системы.

## Цветовые шкалы

Во всех шкалах доступны ступени `50`, `100`, `150`, `200`, `250`, `300`, `400`, `500`, `600`, `700`, `800`, `850`, `900`, `950` и `1000`.

| Шкалы | Ключи в `palette.base` |
| --- | --- |
| Цветные | `red`, `orange`, `amber`, `gold`, `sunny`, `spring`, `herbal`, `green`, `arctic`, `malachite`, `skyBlue`, `blue`, `electricBlue`, `violet`, `orchid`, `fuchsia`, `pink` |
| Серые | `coolGray`, `warmGray`, `gray` |

У серых шкал дополнительно доступны ступени `125` и `175`.

## TypeScript

Пакет экспортирует тип `Palette`. С его помощью можно ограничить выбор цвета доступными шкалами.

```ts
import { palette, type Palette } from '@sddsjs/sdds-colors';

type Color = keyof Palette['base'];

export const getAccentColor = (color: Color) => palette.base[color][500];
```

Объект `palette` и тип `Palette` также доступны из `@sddsjs/sdds-colors/palette`.
