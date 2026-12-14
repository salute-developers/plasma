import React, { createRef, forwardRef } from 'react';
import type {
    ButtonHTMLAttributes,
    ChangeEvent,
    ComponentProps,
    ElementType,
    ForwardRefExoticComponent,
    InputHTMLAttributes,
    RefObject,
} from 'react';
import { describe, expect, expectTypeOf, it } from 'vitest';
import { render } from 'vitest-browser-react';

import { makePolymorphic } from '../types/Polymorphic';

import { createConditionalComponent } from './createConditionalComponent';

/**
 * Vitest выполняет только рантайм-часть. Проверки типов (`expectTypeOf`, `@ts-expect-error`) запускаются отдельно:
 * `npx tsc -p tsconfig.unit.json --noEmit --composite false` из каталога пакета.
 */

type FieldDefaultProps = InputHTMLAttributes<HTMLInputElement> & { label?: string; view?: 'default' | 'accent' };
type FieldClearProps = InputHTMLAttributes<HTMLInputElement> & { label?: string; hasDivider?: boolean };

const FieldDefault = forwardRef<HTMLInputElement, FieldDefaultProps>(({ label, view, ...rest }, ref) => (
    <input ref={ref} data-testid="field" data-variant="default" data-view={view} aria-label={label} {...rest} />
));
FieldDefault.displayName = 'FieldDefault';

const FieldClear = forwardRef<HTMLInputElement, FieldClearProps>(({ label, hasDivider, ...rest }, ref) => (
    <input ref={ref} data-testid="field" data-variant="clear" data-divider={hasDivider} aria-label={label} {...rest} />
));
FieldClear.displayName = 'FieldClear';

// Обычный (не полиморфный) компонент, как TextField, Chip, Badge в вертикалях.
const Field = createConditionalComponent({
    default: FieldDefault,
    clear: FieldClear,
});

type SliderProps = InputHTMLAttributes<HTMLInputElement> & { min: number; max: number };

const createSlider = (variant: string) => {
    const Slider = forwardRef<HTMLInputElement, SliderProps>((props, ref) => (
        <input ref={ref} type="range" data-testid="slider" data-variant={variant} {...props} />
    ));
    Slider.displayName = `Slider(${variant})`;

    return Slider;
};

// Обычный компонент с обязательными пропсами, как TextFieldSlider в вертикалях.
// Из-за них он структурно не совпадает с полиморфным типом и идёт по другой ветке ConditionalComponent.
const Slider = createConditionalComponent({
    default: createSlider('default'),
    clear: createSlider('clear'),
});

type ActionProps = ButtonHTMLAttributes<HTMLElement> & { text?: string; as?: ElementType };

const createAction = (variant: string) => {
    const Action = forwardRef<HTMLElement, ActionProps>(({ as: Tag = 'button', text, ...rest }, ref) => (
        <Tag ref={ref} data-testid="action" data-variant={variant} {...rest}>
            {text}
        </Tag>
    ));
    Action.displayName = `Action(${variant})`;

    return Action;
};

// Полиморфный компонент, как Button в sdds-insol-next.
const Action = createConditionalComponent({
    default: makePolymorphic(createAction('default'), 'button'),
    outline: makePolymorphic(createAction('outline'), 'button'),
});

type FieldProps = ComponentProps<typeof Field>;
type SliderComponentProps = ComponentProps<typeof Slider>;
type ActionComponentProps = ComponentProps<typeof Action>;

const getField = () => document.querySelector('[data-testid="field"]') as HTMLInputElement;
const getSlider = () => document.querySelector('[data-testid="slider"]') as HTMLInputElement;
const getAction = () => document.querySelector('[data-testid="action"]') as HTMLElement;

describe('createConditionalComponent', () => {
    describe('выбор реализации', () => {
        it('без appearance рендерит default', async () => {
            await render(<Field label="Имя" />);

            expect(getField().dataset.variant).toBe('default');
        });

        it('с appearance="default" рендерит default', async () => {
            await render(<Field appearance="default" view="accent" />);

            expect(getField().dataset.variant).toBe('default');
            expect(getField().dataset.view).toBe('accent');
        });

        it('с известным appearance рендерит соответствующий вариант', async () => {
            await render(<Field appearance="clear" hasDivider />);

            expect(getField().dataset.variant).toBe('clear');
            expect(getField().dataset.divider).toBe('true');
        });

        it('с неизвестным appearance откатывается к default', async () => {
            const props = ({ appearance: 'unknown' } as unknown) as FieldProps;

            await render(<Field {...props} />);

            expect(getField().dataset.variant).toBe('default');
        });

        it('пробрасывает ref в выбранный вариант', async () => {
            const ref = createRef<HTMLInputElement>();

            await render(<Field appearance="clear" ref={ref} />);

            expect(ref.current).toBe(getField());
        });
    });

    describe('типы обычного компонента', () => {
        it('ComponentProps не содержит индексной сигнатуры', () => {
            expectTypeOf<string>().not.toExtend<keyof FieldProps>();
            expectTypeOf<FieldProps>().not.toHaveProperty('notAProp');

            // @ts-expect-error неизвестный проп
            const props: FieldProps = { notAProp: 123 };

            expect(props).toBeDefined();
        });

        it('ComponentProps сохраняет собственные пропсы и типы колбэков', () => {
            expectTypeOf<FieldProps>().toHaveProperty('label').toEqualTypeOf<string | undefined>();
            expectTypeOf<FieldProps>().toHaveProperty('appearance').toEqualTypeOf<'default' | 'clear' | undefined>();
            expectTypeOf<NonNullable<FieldProps['onChange']>>()
                .parameter(0)
                .toEqualTypeOf<ChangeEvent<HTMLInputElement>>();
        });

        it('ref типизирован элементом вариантов', () => {
            expectTypeOf<RefObject<HTMLInputElement>>().toExtend<FieldProps['ref']>();
            expectTypeOf<RefObject<HTMLButtonElement>>().not.toExtend<FieldProps['ref']>();

            void (<Field ref={createRef<HTMLInputElement>()} />);
            // @ts-expect-error ref другого элемента
            void (<Field ref={createRef<HTMLButtonElement>()} />);
        });

        it('пропсы forwardRef-части совпадают с ComponentProps', () => {
            type ForwardRefProps<C> = C extends ForwardRefExoticComponent<infer P> ? P : never;

            expectTypeOf<ForwardRefProps<typeof Field>>().toEqualTypeOf<FieldProps>();
        });

        it('обёртка через forwardRef сохраняет типы колбэков', () => {
            const Wrapper = forwardRef<HTMLInputElement, FieldProps>((props, ref) => <Field {...props} ref={ref} />);

            void (
                <Wrapper
                    onChange={(event) => {
                        expectTypeOf(event).toEqualTypeOf<ChangeEvent<HTMLInputElement>>();
                    }}
                />
            );
        });

        it('appearance различает варианты', () => {
            void (<Field view="accent" />);
            void (<Field appearance="default" view="accent" />);
            void (<Field appearance="clear" hasDivider />);

            // @ts-expect-error неизвестный appearance
            void (<Field appearance="unknown" />);
            // @ts-expect-error проп варианта clear недоступен в default
            void (<Field appearance="default" hasDivider />);
            // @ts-expect-error проп варианта default недоступен в clear
            void (<Field appearance="clear" view="accent" />);
            // @ts-expect-error неизвестный проп
            void (<Field notAProp />);
        });

        it('не получает полиморфный as', () => {
            expectTypeOf<FieldProps>().not.toHaveProperty('as');

            // @ts-expect-error as есть только у полиморфных компонентов
            void (<Field as="textarea" />);
        });
    });

    describe('обычный компонент с обязательными пропсами', () => {
        it('пробрасывает ref в выбранный вариант', async () => {
            const ref = createRef<HTMLInputElement>();

            await render(<Slider appearance="clear" min={0} max={10} ref={ref} />);

            expect(ref.current).toBe(getSlider());
            expect(getSlider().dataset.variant).toBe('clear');
        });

        it('принимает ref, типизированный элементом вариантов', () => {
            expectTypeOf<RefObject<HTMLInputElement>>().toExtend<SliderComponentProps['ref']>();
            expectTypeOf<RefObject<HTMLButtonElement>>().not.toExtend<SliderComponentProps['ref']>();

            void (<Slider min={0} max={10} ref={createRef<HTMLInputElement>()} />);
            // @ts-expect-error ref другого элемента
            void (<Slider min={0} max={10} ref={createRef<HTMLButtonElement>()} />);
        });

        it('ComponentProps не содержит индексной сигнатуры и сохраняет обязательные пропсы', () => {
            expectTypeOf<string>().not.toExtend<keyof SliderComponentProps>();
            expectTypeOf<SliderComponentProps>().toHaveProperty('min').toEqualTypeOf<number>();
            expectTypeOf<SliderComponentProps>()
                .toHaveProperty('appearance')
                .toEqualTypeOf<'default' | 'clear' | undefined>();

            // @ts-expect-error не переданы обязательные min и max
            void (<Slider />);
            // @ts-expect-error неизвестный проп
            void (<Slider min={0} max={10} notAProp />);
        });
    });

    describe('полиморфный компонент', () => {
        it('рендерит элемент по умолчанию и выбранный вариант', async () => {
            await render(<Action appearance="outline" text="Кнопка" />);

            expect(getAction().tagName).toBe('BUTTON');
            expect(getAction().dataset.variant).toBe('outline');
        });

        it('рендерит элемент из as с его атрибутами', async () => {
            await render(<Action as="a" href="/link" text="Ссылка" />);

            expect(getAction().tagName).toBe('A');
            expect(getAction().getAttribute('href')).toBe('/link');
            expect(getAction().dataset.variant).toBe('default');
        });

        it('ComponentProps не содержит индексной сигнатуры', () => {
            expectTypeOf<string>().not.toExtend<keyof ActionComponentProps>();
            expectTypeOf<ActionComponentProps>().not.toHaveProperty('notAProp');
            expectTypeOf<ActionComponentProps>().toHaveProperty('as').toEqualTypeOf<'button' | undefined>();
            expectTypeOf<ActionComponentProps>()
                .toHaveProperty('appearance')
                .toEqualTypeOf<'default' | 'outline' | undefined>();
        });

        it('as добавляет пропсы выбранного элемента', () => {
            void (<Action as="a" href="/link" target="_blank" appearance="outline" />);
            void (<Action as="input" type="submit" />);
            void (<Action text="Кнопка" disabled />);

            // @ts-expect-error href нет у элемента по умолчанию
            void (<Action href="/link" />);
            // @ts-expect-error href нет у input
            void (<Action as="input" href="/link" />);
            // @ts-expect-error неизвестный appearance
            void (<Action appearance="unknown" />);
            // @ts-expect-error неизвестный проп
            void (<Action notAProp />);
        });

        it('ref соответствует элементу из as', () => {
            void (<Action ref={createRef<HTMLButtonElement>()} />);
            void (<Action as="a" href="/link" ref={createRef<HTMLAnchorElement>()} />);

            // @ts-expect-error ref другого элемента
            void (<Action as="a" href="/link" ref={createRef<HTMLInputElement>()} />);
        });
    });
});
