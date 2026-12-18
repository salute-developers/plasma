import * as React from 'react';
import type { ComponentProps } from 'react';
import { describe, it } from 'node:test';
import { expectTypeOf } from 'expect-type';
import { TextField } from '@salutejs/plasma-b2c';

type TextFieldProps = ComponentProps<typeof TextField>;

// Набор значений `appearance` каждая библиотека задает сама.
// Для библиотек без `appearance="clear"` этот файл исключен в `script.mjs`.
describe('Appearance', () => {
    it('Variations', () => {
        type Appearance = NonNullable<TextFieldProps['appearance']>;
        expectTypeOf<'default' | 'clear'>().toExtend<Appearance>();
        expectTypeOf<string>().not.toExtend<Appearance>();
    });

    it('Clear', () => {
        expectTypeOf<TextFieldProps>({
            label: 'Clear',
            appearance: 'clear',
            clear: true,
            hasDivider: true,
        });

        () => {
            return <TextField label="Clear" appearance="clear" clear hasDivider placeholder="Введите значение" />;
        };
    });
});
