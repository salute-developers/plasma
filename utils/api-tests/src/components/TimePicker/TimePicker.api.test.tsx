import * as React from 'react';
import type { ComponentProps, ReactElement, ReactNode } from 'react';
import { describe, it } from 'node:test';
import { expectTypeOf } from 'expect-type';
import { TimePicker } from '@salutejs/plasma-b2c';

type Props = ComponentProps<typeof TimePicker>;

describe('Basics', () => {
    it('Common', () => {
        expectTypeOf<Props>().toHaveProperty('value').toEqualTypeOf<string | undefined>();
        expectTypeOf<Props>().toHaveProperty('disabled').toEqualTypeOf<boolean | undefined>();
        expectTypeOf<Props>().toHaveProperty('readonly').toEqualTypeOf<boolean | undefined>();
        expectTypeOf<Props>().toHaveProperty('stretched').toEqualTypeOf<boolean | undefined>();
        expectTypeOf<Props>().toHaveProperty('label').toEqualTypeOf<string | undefined>();
        expectTypeOf<Props>().toHaveProperty('titleCaption').toEqualTypeOf<ReactNode | undefined>();
        expectTypeOf<Props>().toHaveProperty('placeholder').toEqualTypeOf<string | undefined>();
        expectTypeOf<Props>().toHaveProperty('contentLeft').toEqualTypeOf<ReactElement | undefined>();
        expectTypeOf<Props>().toHaveProperty('contentRight').toEqualTypeOf<ReactElement | undefined>();
        expectTypeOf<Props>().toHaveProperty('columnsQuantity').toEqualTypeOf<2 | 3 | undefined>();
        expectTypeOf<Props>()
            .toHaveProperty('multiplicityMinutes')
            .toEqualTypeOf<1 | 5 | 10 | 15 | 20 | 30 | undefined>();
        expectTypeOf<Props>()
            .toHaveProperty('multiplicitySeconds')
            .toEqualTypeOf<1 | 5 | 10 | 15 | 20 | 30 | undefined>();
        expectTypeOf<Props>().toHaveProperty('hasTimeFormat').toEqualTypeOf<boolean | undefined>();
    });

    it('Variations', () => {
        type View = NonNullable<Props['view']>;
        expectTypeOf<View>().toExtend<string>();
        expectTypeOf<string>().not.toExtend<View>();

        type Size = NonNullable<Props['size']>;
        expectTypeOf<Size>().toExtend<string>();
        expectTypeOf<string>().not.toExtend<Size>();
    });
});

describe('Examples', () => {
    it('Basic', () => {
        () => {
            void (<TimePicker value="00:00" label="Лейбл" titleCaption="Подпись к полю" />);
            void (<TimePicker value="00:00:00" columnsQuantity={3} />);
        };
    });

    it('Multiplicity minutes and seconds', () => {
        () => {
            void (<TimePicker value="00:00" multiplicityMinutes={5} />);
            void (<TimePicker value="00:00:00" multiplicityMinutes={15} />);
            void (<TimePicker value="00:00:00" multiplicitySeconds={20} />);
            void (
                <TimePicker value="00:00:00" columnsQuantity={3} multiplicityMinutes={15} multiplicitySeconds={20} />
            );
        };

        // Negative cases
        // @ts-expect-error - 7 is not a valid multiplicity value
        expectTypeOf<Props>({ value: '00:00', multiplicityMinutes: 7 });

        // @ts-expect-error - 8 is not a valid multiplicity value
        expectTypeOf<Props>({ value: '00:00', multiplicitySeconds: 8 });
    });
});
