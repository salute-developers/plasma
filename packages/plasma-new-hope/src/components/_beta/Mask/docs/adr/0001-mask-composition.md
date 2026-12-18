# ADR 0001: Mask как движок редактирования поверх базового Input

-   **Дата предложения:** 2026-11-20.
-   **Статус:** реализовано в beta, предложено к принятию через ревью PR.
-   **Область решения:** модель значения, операции маски, события React/DOM, история, каретка и композиция Mask с Input.

## Контекст

[Прежняя Mask](../../../../Mask/Mask.tsx) создаётся через `composeMask(InputComponent)` и использует
`@salutejs/react-maskinput`; публичные типы связаны с `@salutejs/input-core`. Такая композиция
оставляет форматирование, каретку и часть браузерных событий во внешней абстракции. Для beta Mask
нужно одновременно поддерживать:

-   заполнение и перезапись позиций, удаление и уплотнение выделенного диапазона;
-   фиксированные разделители, направляющую и раздельное оформление сегментов;
-   controlled и uncontrolled режимы, включая отложенное подтверждение controlled-значения;
-   undo/redo со значением и выделением;
-   вставку, вырезание, копирование, мобильные клавиатуры, автозаполнение и IME;
-   Unicode-символы без разрыва surrogate pair;
-   общую оболочку beta Input с подписями, слотами, hint и accessibility.

Mask не выполняет прикладную валидацию и не управляет отправкой формы. Её задача — преобразовывать
редактирование строки в согласованную модель и передавать результат потребителю. Общая разметка поля
остаётся у Input согласно [ADR Input](../../../Input/docs/adr/0001-input-composition.md).

## Решение

Mask состоит из чистого движка, адаптера событий и представления на одном нативном input.

| Часть                   | Ответственность                                                                                   |
| ----------------------- | ------------------------------------------------------------------------------------------------- |
| `Mask.tsx`              | Объединяет ref, вызывает `useMask`, передаёт общие свойства в Input и формирует indicator.        |
| `hooks/useMask.ts`      | Controlled/uncontrolled режим, маршрутизация событий, history, IME, focus, selection и callbacks. |
| `utils/mask.ts`         | Компиляция настроек, разбор строк, построение модели и операции без React и DOM.                  |
| `utils/getInputEdit.ts` | Восстановление диапазона и текста нативной правки по старой и новой строкам.                      |
| `MaskControl.tsx`       | Нативный input и декоративные сегменты поверх него для активного pattern.                         |
| `Input`                 | Оболочка, подписи, hint, affixes, helpers, focus routing и слот `renderInput`.                    |

```mermaid
flowchart TD
    Consumer["Потребитель<br/>value, defaultValue, callbacks"] --> Mask["Mask"]
    Mask --> Hook["useMask<br/>События и синхронизация"]
    Hook --> Engine["utils/mask<br/>Чистые переходы"]
    Hook --> Recovery["getInputEdit<br/>Восстановление native edit"]
    Mask --> Input["beta Input<br/>Оболочка и accessibility"]
    Input --> RenderSlot["renderInput"]
    RenderSlot --> Control["MaskControl"]
    Hook -.->|"inputProps, segments, selection, scrollLeft"| Control
    Control --> Native["Один нативный input<br/>Фокус, Selection API, ref"]
    Control --> Layer["Декоративные сегменты<br/>aria-hidden"]
```

## Публичные режимы

Настройки объединены в `mask`:

1. **Строка или `pattern`.** Шаблон `0` — цифра, `a` — латиница, `я` — кириллица,
   `*` — любой однострочный символ. `definitions` дополняет или переопределяет правила,
   `guide` задаёт направляющую, `showPrefix` разрешает пустой префикс.
2. **`format`.** Потребительский formatter получает `{ value, selection, input }` и возвращает
   значение, представление и каретку. Настройки pattern с ним типами запрещены.
3. **Без mask.** Используется обычная однострочная строка; Mask сохраняет нативное редактирование.

`visibility` равна `focus`, `always` или `never`. От неё зависит только представление направляющей,
а не модель заполненности. `value` и `defaultValue` принимают исходную или форматированную строку.
`onValueChange` возвращает `value` без незаполненного окончания и полный `maskedValue`.
`onChange` получает нативный input в `target/currentTarget`; его отображаемое значение учитывает
`visibility`.

## Модель pattern

Компиляция создаёт `tokens` для всех видимых символов и `slots` только для редактируемых позиций.
Пробелы шаблона становятся неразрывными. Экранирование `\` превращает зарезервированный символ
в константу. До построения токенов из pattern и guide удаляются CR/LF: нативный input однострочный,
поэтому переводы строки недопустимы и в константах, и в пользовательских определениях.

Заполненность хранится в `state.values`: введённый Unicode-символ или `null`. Нельзя восстанавливать
её только из видимой строки — при `guide="0"` введённый ноль и пустая позиция выглядят одинаково.

```ts
pattern = '00-00';
value = '12';

values = ['1', '2', null, null];
maskedValue = '12-__';
visibleValue = '12-';
```

`buildMaskState` повторно проверяет значения правилами и строит сегменты `value`, `separator`,
`placeholder`. Каждый сегмент имеет `start/end` в UTF-16 units, как Selection API нативного input.
`visibleEnd` отсекает только незаполненное окончание, сохраняя внутренние пустые позиции.

```mermaid
flowchart LR
    Source["Исходная или форматированная строка"] --> Parse["parseMaskValue"]
    Parse --> Prefix["Распознать prefix и raw/formatted форму"]
    Prefix --> Values["Заполнить values по slots"]
    Values --> Build["buildMaskState"]
    Build --> Segments["segments<br/>Текст, тип, UTF-16 границы"]
    Build --> Masked["maskedValue"]
    Build --> Visible["visibleValue<br/>Без пустого окончания"]
```

Префикс распознаётся целиком, чтобы первый символ исходных данных не был принят за фиксированный
код страны. При вставке уже форматированной строки совпадающие константы пропускаются.

## Маршрутизация событий

Все реальные изменения проходят через `apply → editMask → commit`. Обычные печатаемые символы
не обрабатываются в `onKeyDown`: он отвечает за deletion, навигацию и history.

```mermaid
flowchart TD
    Action["Действие пользователя"] --> Kind{"Источник"}
    Kind -->|"beforeinput с data"| Before["Отменить native insert<br/>apply(data, selection)"]
    Kind -->|"keydown Backspace/Delete"| Key["preventDefault<br/>apply(operation, selection)"]
    Kind -->|"paste/cut"| Clipboard["Заполнить clipboard при cut<br/>apply общей операции"]
    Kind -->|"input без beforeinput"| Change["getInputEdit<br/>Восстановить диапазон и input"]
    Kind -->|"IME composition"| IME["Не менять модель до compositionend"]
    Before --> Edit["editMask"]
    Key --> Edit
    Clipboard --> Edit
    Change --> Edit
    IME --> Edit
    Edit --> Commit["commit<br/>Модель, callbacks, selection, history"]
```

Если `beforeinput` недоступен, браузер сначала меняет DOM. `getInputEdit` сравнивает прежний
`displayValue` с новым значением и кареткой, затем возвращает старый диапазон и вставленный текст.
Общий префикс и суффикс сравниваются полными Unicode code points, а возвращаемые offsets остаются
UTF-16. Это исключает восстановление одиночного high/low surrogate.

В pattern native deletion без выделения дополнительно различает Backspace и Delete, чтобы пропустить
разделители. В formatter режиме используется восстановленный нативный диапазон без pattern clamping:
например, выделение `BC` в `ABCD` удаляется как `[1, 3)` независимо от наличия `beforeinput`.

## Операции редактирования

### Pattern

-   Ввод перезаписывает позицию и не сдвигает остаток.
-   Недопустимые символы пропускаются; переполнение отбрасывается.
-   Выделение очищается только после первого принятого символа. Полностью невалидная вставка
    сохраняет данные, selection и redo.
-   Backspace/Delete одиночной позиции обнуляет её без сдвига suffix.
-   Удаление выделения уплотняет оставшиеся значения влево с повторной проверкой правил каждого slot.
-   Фиксированный префикс не редактируется.

### Formatter и обычный текст

Formatter получает строковый диапазон и сам возвращает результат и selection. Backspace и Delete
при collapsed selection расширяют диапазон на полный Unicode code point. CR/LF удаляются из input,
`value` и `maskedValue`; returned selection корректируется на число удалённых кодовых единиц.
Для `type="url"` из значений дополнительно удаляются начальные и конечные ASCII whitespace.
Нормализация применяется к plain text, slots, literals/guide и formatter results, а selection offsets
пересчитываются вместе с ней. Обычные текстовые типы сохраняют пробелы.

```mermaid
flowchart TD
    State["state + selection + input"] --> Active{"Активен pattern?"}
    Active -->|Да| Range["Найти выбранные slots"]
    Range --> Operation{"Операция"}
    Operation -->|insert| Insert["Перезапись или уплотнение выделения"]
    Operation -->|backspace/delete| Remove["Очистить или уплотнить slots"]
    Insert --> Rebuild["buildMaskState"]
    Remove --> Rebuild
    Active -->|Нет| Text["Formatter или обычный splice<br/>Unicode-safe диапазон"]
    Text --> Custom["customState<br/>Однострочная нормализация"]
    Rebuild --> Result["next state + next selection"]
    Custom --> Result
```

## Controlled, uncontrolled и история

В uncontrolled режиме текущим состоянием является `internal`. В controlled режиме источником истины
остаётся prop `value`. `lastEdit` сохраняет модель последней операции, поэтому совпадающее
`value === visibleValue` или `value === maskedValue` не разбирается повторно по направляющей.
`lastAccepted` отдельно сохраняет последнюю подтверждённую модель: если предложение отклонено,
именно она используется для текущего `value`, и guide не превращается во введённые данные.
Это сохраняет различие между введёнными символами и guide даже при отложенном подтверждении.

Controlled history не является optimistic: запись появляется только после того, как controlled
`value` подтвердил конкретный edit. Если родитель отклонил предложение, undo и redo не меняются.
Внешнее значение или новая definition сбрасывают историю. Настройки с эквивалентным содержанием
не сбрасывают её благодаря `sameMaskDefinition`.

```mermaid
sequenceDiagram
    participant User as Пользователь
    participant Hook as useMask
    participant Parent as Controlled parent
    User->>Hook: Редактирование
    Hook->>Hook: next state + pending selection
    Hook->>Parent: onChange / onValueChange
    alt Parent подтверждает edit
        Parent-->>Hook: value совпадает с next.visibleValue/maskedValue
        Hook->>Hook: Использовать lastEdit, добавить previous в past, очистить future
        Hook->>Hook: Восстановить сохранённую каретку
    else Parent отклоняет edit
        Parent-->>Hook: Прежний value
        Hook->>Hook: Восстановить прежнее отображение; history не добавлять
    else Parent прислал внешнее значение
        Parent-->>Hook: Другое value
        Hook->>Hook: Разобрать внешнее значение и сбросить history
    end
```

Undo/redo хранит до 100 записей `{ state, selection }`. Восстановление возвращает и заполненность,
и направление выделения. В controlled режиме перемещение записи между past и future также ждёт
подтверждения предложенного значения; отклонённый undo/redo не меняет стеки. Новая принятая правка
очищает future; невалидная или отклонённая — нет.

## IME

Во время composition браузер должен владеть preedit. `beforeinput` и `input` с
`insertCompositionText` не вызывают движок и не отменяются. Временный `compositionValue` передаётся
в controlled native input, чтобы React не восстанавливал прежний `displayValue` после события.
Нативный preedit остаётся видимым, а декоративный слой со старыми сегментами временно скрывается.
Модель, history и callbacks при этом не меняются. Без mask `compositionend` коммитит обычную строку.

На `compositionend` итоговая строка восстанавливается через `getInputEdit` и один раз проходит
`apply`. Завершающий native composition input игнорируется, поэтому preedit не применяется дважды.

```mermaid
sequenceDiagram
    participant Browser as Браузер / IME
    participant Hook as useMask
    participant Engine as Движок
    Browser->>Hook: compositionstart
    Hook->>Hook: composition active
    Browser->>Hook: beforeinput/input insertCompositionText
    Hook->>Hook: Сохранить native preedit в compositionValue; не вызывать движок
    Browser->>Hook: compositionend
    Hook->>Engine: Одна восстановленная итоговая правка
    Engine-->>Hook: next state + selection
    Hook->>Hook: commit и callbacks
    Browser->>Hook: Завершающий composition input
    Hook->>Hook: Игнорировать повторную обработку
```

## Selection, clipboard и представление

Для активного pattern `clampSelection` ограничивает диапазон редактируемой областью, а collapsed
каретку переносит с разделителя к следующему slot. Стрелки, Home и End перемещаются по editable
позициям. При смене definition selection переносится по индексам slots, а не по старым offsets.
Для formatter нативный диапазон сохраняется без pattern clamping.

Copy возвращает только полностью выделенные введённые сегменты без разделителей и guide. Cut сначала
заполняет clipboard, затем вызывает общее удаление. Пустое выделение не очищает существующий clipboard.

`MaskControl` оставляет один нативный input для формы, фокуса, Selection API и ref. В pattern его текст
прозрачен, а видимые сегменты рисуются декоративным `aria-hidden` слоем с `pointer-events: none`.
Слой сдвигается на `scrollLeft` нативного поля. Каретка остаётся нативной и использует
`--sdds-core-input-caret-color` как в активном pattern, так и без маски.

```mermaid
flowchart LR
    Native["Нативный input<br/>Прозрачный текст в pattern"] --> Caret["Видимая native caret"]
    Native --> Scroll["scrollLeft"]
    Scroll --> Layer["translate декоративного слоя"]
    Segments["value / separator / placeholder"] --> Layer
    Selection["selection"] --> Highlight["Нативное ::selection<br/>Highlight / HighlightText"]
    Highlight --> Layer
```

## Оформление и конфигурация

Input получает CSS-переменные Mask через корневой CSS Module. Конфигурации appearance задают цвета,
размеры и validationState; нейтральный counter объявлен в общем блоке всех состояний. Размер иконки и
токен `hintSize` вычисляются в Input по `label.placement`: `outer` использует `s`, остальные — `m`.
Отдельного пропа размера хинта нет. Движок `withBetaConfig` выбирает appearance только по собственному
ключу конфигурации и иначе применяет default.

## Альтернативы

-   **Адаптировать `react-maskinput`.** Сократило бы начальную реализацию, но оставило бы внешнюю
    синхронизацию модели, selection, history и сегментов.
-   **Встроить маскирование в Input.** Связало бы общую оболочку с конкретным сценарием и усложнило
    TextField, TagsInput и другие потребители.
-   **Второй input или `contenteditable`.** Потребовало бы отдельно синхронизировать форму, фокус,
    clipboard, accessibility и Selection API.

## Последствия и проверки

Чистые переходы проверяются Node unit-тестами: разбор, перезапись, удаление, formatter, Unicode,
однострочность и восстановление native edit. Браузерные Vitest-тесты покрывают controlled/uncontrolled,
отложенное и отклонённое значение, history, IME, clipboard, selection, focus, ARIA и композицию с Input.
Публичные типы отдельно проверяются API type-check тестами; example adapter и его type assertions
входит в корневой TypeScript-проект `plasma-new-hope`.

Собственный движок увеличивает зону ответственности команды: различия браузерного ввода требуют
поддерживать тестами. Взамен модель, история, каретка и представление развиваются согласованно и не
зависят от внешнего mask engine.
