import type { ComponentProps } from 'react';
import { describe, it } from 'node:test';
import { expectTypeOf } from 'expect-type';
import { Select } from '@salutejs/plasma-b2c';

type SelectProps = ComponentProps<typeof Select>;

// Набор значений `appearance` каждая библиотека задает сама.
// Для библиотек без `appearance="clear"` этот файл исключен в `script.mjs`.
describe('Appearance', () => {
    it('Variations', () => {
        type Appearance = NonNullable<SelectProps['appearance']>;
        expectTypeOf<'default' | 'clear'>().toExtend<Appearance>();
        expectTypeOf<string>().not.toExtend<Appearance>();
    });

    it('Clear', () => {
        expectTypeOf<SelectProps>({ items: [], appearance: 'clear', hasDivider: true });
        expectTypeOf<SelectProps>({ items: [], appearance: 'default' });
    });
});
