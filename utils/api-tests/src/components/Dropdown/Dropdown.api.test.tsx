import * as React from 'react';
import type { AriaRole, ComponentProps, CSSProperties, ReactNode, RefObject, SyntheticEvent } from 'react';
import { describe, it } from 'node:test';
import { expectTypeOf } from 'expect-type';
import { Dropdown } from '@salutejs/plasma-b2c';
import type { DropdownItemOption } from '@salutejs/plasma-b2c';

type DropdownComponentProps = ComponentProps<typeof Dropdown>;

describe('Basics', () => {
    it('Common', () => {
        expectTypeOf<DropdownComponentProps>().toHaveProperty('items').toEqualTypeOf<DropdownItemOption[]>();
        expectTypeOf<DropdownComponentProps>().toHaveProperty('trigger').toEqualTypeOf<'hover' | 'click' | undefined>();
        expectTypeOf<DropdownComponentProps>()
            .toHaveProperty('placement')
            .toEqualTypeOf<
                | 'auto'
                | 'top-start'
                | 'top-center'
                | 'top-end'
                | 'right-start'
                | 'right-center'
                | 'right-end'
                | 'bottom-start'
                | 'bottom-center'
                | 'bottom-end'
                | 'left-start'
                | 'left-center'
                | 'left-end'
                | 'top'
                | 'bottom'
                | 'left'
                | 'right'
                | undefined
            >();
        expectTypeOf<DropdownComponentProps>().toHaveProperty('children').toEqualTypeOf<ReactNode | undefined>();
        expectTypeOf<DropdownComponentProps>()
            .toHaveProperty('variant')
            .toEqualTypeOf<'normal' | 'tight' | undefined>();
        expectTypeOf<DropdownComponentProps>()
            .toHaveProperty('zIndex')
            .toEqualTypeOf<CSSProperties['zIndex'] | undefined>();
        expectTypeOf<DropdownComponentProps>()
            .toHaveProperty('listMaxHeight')
            .toEqualTypeOf<CSSProperties['height'] | undefined>();
        expectTypeOf<DropdownComponentProps>()
            .toHaveProperty('listWidth')
            .toEqualTypeOf<CSSProperties['width'] | undefined>();
        expectTypeOf<DropdownComponentProps>()
            .toHaveProperty('portal')
            .toEqualTypeOf<string | RefObject<HTMLElement | null> | undefined>();
        expectTypeOf<DropdownComponentProps>()
            .toHaveProperty('renderItem')
            .toEqualTypeOf<((item: DropdownItemOption) => ReactNode) | undefined>();
        expectTypeOf<DropdownComponentProps>().toHaveProperty('beforeList').toEqualTypeOf<ReactNode | undefined>();
        expectTypeOf<DropdownComponentProps>().toHaveProperty('afterList').toEqualTypeOf<ReactNode | undefined>();
        expectTypeOf<DropdownComponentProps>()
            .toHaveProperty('onToggle')
            .toEqualTypeOf<((isOpen: boolean, event?: SyntheticEvent | Event) => void) | undefined>();
        expectTypeOf<DropdownComponentProps>().toHaveProperty('alwaysOpened').toEqualTypeOf<boolean | undefined>();
        expectTypeOf<DropdownComponentProps>()
            .toHaveProperty('onHover')
            .toEqualTypeOf<((index: number, item: DropdownItemOption) => void) | undefined>();
        expectTypeOf<DropdownComponentProps>()
            .toHaveProperty('onItemSelect')
            .toEqualTypeOf<((item: DropdownItemOption, event: SyntheticEvent) => void) | undefined>();
        expectTypeOf<DropdownComponentProps>().toHaveProperty('openByRightClick').toEqualTypeOf<boolean | undefined>();
        expectTypeOf<DropdownComponentProps>().toHaveProperty('offset').toEqualTypeOf<[number, number] | undefined>();
        expectTypeOf<DropdownComponentProps>().toHaveProperty('closeOnSelect').toEqualTypeOf<boolean | undefined>();
        expectTypeOf<DropdownComponentProps>()
            .toHaveProperty('closeOnOverlayClick')
            .toEqualTypeOf<boolean | undefined>();
        expectTypeOf<DropdownComponentProps>().toHaveProperty('itemRole').toEqualTypeOf<string | undefined>();
        expectTypeOf<DropdownComponentProps>().toHaveProperty('disabled').toEqualTypeOf<boolean | undefined>();
    });

    it('Variations', () => {
        type View = NonNullable<DropdownComponentProps['view']>;
        expectTypeOf<View>().toExtend<string>();
        expectTypeOf<string>().not.toExtend<View>();

        type Size = NonNullable<DropdownComponentProps['size']>;
        expectTypeOf<Size>().toExtend<string>();
        expectTypeOf<string>().not.toExtend<Size>();
    });

    it('HTMLDivElement', () => {
        expectTypeOf<DropdownComponentProps>().toHaveProperty('id').toEqualTypeOf<string | undefined>();
        expectTypeOf<DropdownComponentProps>().toHaveProperty('className').toEqualTypeOf<string | undefined>();
        expectTypeOf<DropdownComponentProps>().toHaveProperty('style').toEqualTypeOf<CSSProperties | undefined>();
        expectTypeOf<DropdownComponentProps>()
            .toHaveProperty('onClick')
            .toEqualTypeOf<React.MouseEventHandler<HTMLDivElement> | undefined>();
        expectTypeOf<DropdownComponentProps>()
            .toHaveProperty('onMouseEnter')
            .toEqualTypeOf<React.MouseEventHandler<HTMLDivElement> | undefined>();
        expectTypeOf<DropdownComponentProps>()
            .toHaveProperty('onMouseLeave')
            .toEqualTypeOf<React.MouseEventHandler<HTMLDivElement> | undefined>();
        expectTypeOf<DropdownComponentProps>()
            .toHaveProperty('onKeyDown')
            .toEqualTypeOf<React.KeyboardEventHandler<HTMLDivElement> | undefined>();
        expectTypeOf<DropdownComponentProps>().toHaveProperty('aria-label').toEqualTypeOf<string | undefined>();
        expectTypeOf<DropdownComponentProps>().toHaveProperty('role').toEqualTypeOf<AriaRole | undefined>();
        expectTypeOf<DropdownComponentProps>().toHaveProperty('tabIndex').toEqualTypeOf<number | undefined>();
    });
});

describe('Generics', () => {
    it('ItemOption', () => {
        const items = [{ value: 'first', label: 'First', customValue: 42 }];

        void (
            <Dropdown
                items={items}
                renderItem={(item) => item.customValue.toFixed()}
                onHover={(index, item) => item.customValue + index}
                onItemSelect={(item, event) => {
                    item.customValue.toFixed();
                    event.preventDefault();
                }}
            />
        );
    });
});

describe('Examples', () => {
    it('Basic', () => {
        expectTypeOf<DropdownComponentProps>({
            items: [{ value: 'settings', label: 'Settings', trigger: 'click', disabled: false }],
            trigger: 'click',
            placement: 'bottom-start',
            variant: 'tight',
            listWidth: '16rem',
            offset: [0, 8],
            beforeList: 'Menu heading',
            afterList: <button type="button">Footer action</button>,
            closeOnSelect: false,
        });

        void (
            <Dropdown items={[{ value: 'profile', label: 'Profile' }]} alwaysOpened>
                <button type="button">Open menu</button>
            </Dropdown>
        );
    });
});
