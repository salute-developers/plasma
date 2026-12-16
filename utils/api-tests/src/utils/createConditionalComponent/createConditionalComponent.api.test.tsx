import React, { createRef, forwardRef } from 'react';
import type {
    ButtonHTMLAttributes,
    ComponentProps,
    ComponentPropsWithRef,
    ComponentPropsWithoutRef,
    ComponentRef,
    ForwardRefExoticComponent,
    InputHTMLAttributes,
} from 'react';
import styled from 'styled-components';
import { describe, it } from 'node:test';
import { expectTypeOf } from 'expect-type';
import { createConditionalComponent } from '@salutejs/plasma-new-hope/styled-components';
import type {
    PolymorphicComponentPropsWithRef,
    PolymorphicForwardRefComponent,
} from '@salutejs/plasma-new-hope/styled-components';

type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> & {
    label?: string;
    size?: 's' | 'm';
};

type ClearTextFieldProps = TextFieldProps & {
    clear?: boolean;
};

type PropsFromForwardRef<T> = T extends ForwardRefExoticComponent<infer Props> ? Props : never;

const TextField = forwardRef<HTMLInputElement, TextFieldProps>(() => null);
const ClearTextField = forwardRef<HTMLInputElement, ClearTextFieldProps>(() => null);
const Button = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement>>(() => null);

const PolymorphicTextField = (TextField as unknown) as PolymorphicForwardRefComponent<'input', TextFieldProps>;
const PolymorphicClearTextField = (ClearTextField as unknown) as PolymorphicForwardRefComponent<
    'input',
    ClearTextFieldProps
>;

const DefaultOnly = createConditionalComponent({ default: TextField });
const IntrinsicDefault = createConditionalComponent({ default: 'input' });
const Conditional = createConditionalComponent({ default: TextField, clear: ClearTextField });
const MixedElements = createConditionalComponent({ default: TextField, button: Button });
const PolymorphicDefaultOnly = createConditionalComponent({ default: PolymorphicTextField });
const PolymorphicConditional = createConditionalComponent({
    default: PolymorphicTextField,
    clear: PolymorphicClearTextField,
});
const MixedPolymorphicConditional = createConditionalComponent({
    default: PolymorphicTextField,
    clear: ClearTextField,
});

describe('createConditionalComponent types', () => {
    describe('without polymorphism', () => {
        it('infers exact props for a default-only component', () => {
            type Props = ComponentProps<typeof DefaultOnly>;
            type PropsWithoutRef = ComponentPropsWithoutRef<typeof DefaultOnly>;

            expectTypeOf<string>().not.toExtend<keyof Props>();
            expectTypeOf<string>().not.toExtend<keyof PropsWithoutRef>();
            expectTypeOf<Props['appearance']>().toEqualTypeOf<'default' | undefined>();
            expectTypeOf<Props['onChange']>().toEqualTypeOf<TextFieldProps['onChange']>();
            expectTypeOf<PropsFromForwardRef<typeof DefaultOnly>>().toEqualTypeOf<Props>();

            void (<DefaultOnly label="Label" appearance="default" />);
            // @ts-expect-error
            void (<DefaultOnly appearance="clear" />);
            // @ts-expect-error
            void (<DefaultOnly notAProp />);
            // @ts-expect-error
            void (<DefaultOnly as="a" href="/" />);
        });

        it('supports an intrinsic default component', () => {
            type Props = ComponentProps<typeof IntrinsicDefault>;

            expectTypeOf<string>().not.toExtend<keyof Props>();
            expectTypeOf<ComponentRef<typeof IntrinsicDefault>>().toEqualTypeOf<HTMLInputElement>();

            void (<IntrinsicDefault appearance="default" ref={createRef<HTMLInputElement>()} />);
            void (<IntrinsicDefault onChange={(event) => event.currentTarget.value} />);
            // @ts-expect-error
            void (<IntrinsicDefault notAProp />);
            // @ts-expect-error
            void (<IntrinsicDefault as="a" href="/" />);
        });

        it('infers exact props and discriminates appearance variants', () => {
            type Props = ComponentProps<typeof Conditional>;
            type PropsWithRef = ComponentPropsWithRef<typeof Conditional>;
            type PropsWithoutRef = ComponentPropsWithoutRef<typeof Conditional>;

            expectTypeOf<string>().not.toExtend<keyof Props>();
            expectTypeOf<string>().not.toExtend<keyof PropsWithRef>();
            expectTypeOf<string>().not.toExtend<keyof PropsWithoutRef>();
            expectTypeOf<ComponentRef<typeof Conditional>>().toEqualTypeOf<HTMLInputElement>();
            expectTypeOf<Props['appearance']>().toEqualTypeOf<'default' | 'clear' | undefined>();

            void (<Conditional label="Label" />);
            void (<Conditional appearance="clear" clear />);
            void (<Conditional onChange={(event) => event.currentTarget.value} />);
            // @ts-expect-error
            void (<Conditional clear />);
            // @ts-expect-error
            void (<Conditional appearance="unknown" />);
            // @ts-expect-error
            void (<Conditional notAProp />);
            // @ts-expect-error
            void (<Conditional as="a" href="/" />);
        });

        it('keeps callback types through ComponentProps and forwardRef wrappers', () => {
            type Props = ComponentProps<typeof Conditional>;

            const Wrapper: typeof Conditional = forwardRef<HTMLInputElement, Props>((props, ref) => (
                <Conditional {...props} ref={ref} />
            ));

            void (<Wrapper onChange={(event) => event.currentTarget.value} />);
        });

        it('accepts refs for every variant element', () => {
            void (<MixedElements ref={createRef<HTMLInputElement>()} />);
            void (<MixedElements ref={createRef<HTMLButtonElement>()} />);
            void (<MixedElements appearance="button" ref={createRef<HTMLInputElement>()} />);
            void (<MixedElements appearance="button" ref={createRef<HTMLButtonElement>()} />);
        });

        it('stays assignable from styled components', () => {
            const StyledDefaultOnly: typeof DefaultOnly = styled(DefaultOnly)``;
            const StyledConditional: typeof Conditional = styled(Conditional)``;

            void StyledDefaultOnly;
            void StyledConditional;
        });
    });

    describe('with polymorphism', () => {
        it('infers exact default props including the default as prop', () => {
            type Props = ComponentProps<typeof PolymorphicDefaultOnly>;
            type PropsWithRef = ComponentPropsWithRef<typeof PolymorphicDefaultOnly>;
            type PropsWithoutRef = ComponentPropsWithoutRef<typeof PolymorphicDefaultOnly>;

            expectTypeOf<string>().not.toExtend<keyof Props>();
            expectTypeOf<string>().not.toExtend<keyof PropsWithRef>();
            expectTypeOf<string>().not.toExtend<keyof PropsWithoutRef>();
            expectTypeOf<ComponentRef<typeof PolymorphicDefaultOnly>>().toEqualTypeOf<HTMLInputElement>();
            expectTypeOf<Props['as']>().toEqualTypeOf<'input' | undefined>();
            expectTypeOf<Props['appearance']>().toEqualTypeOf<'default' | undefined>();
            expectTypeOf<Props['onChange']>().toEqualTypeOf<TextFieldProps['onChange']>();

            void (<PolymorphicDefaultOnly label="Label" />);
            void (<PolymorphicDefaultOnly as="a" href="/" />);
            // @ts-expect-error
            void (<PolymorphicDefaultOnly notAProp />);
            // @ts-expect-error
            void (<PolymorphicDefaultOnly href="/" />);
        });

        it('supports polymorphic props, refs and appearance variants', () => {
            type Props = ComponentProps<typeof PolymorphicConditional>;

            expectTypeOf<string>().not.toExtend<keyof Props>();
            expectTypeOf<Props['appearance']>().toEqualTypeOf<'default' | 'clear' | undefined>();
            type ExpectedProps = PolymorphicComponentPropsWithRef<
                'input',
                (TextFieldProps & { appearance?: 'default' }) | (ClearTextFieldProps & { appearance: 'clear' })
            >;
            expectTypeOf<Props>().toEqualTypeOf<ExpectedProps>();
            // @ts-expect-error
            expectTypeOf<ExpectedProps>({ clear: true });
            // @ts-expect-error
            expectTypeOf<Props>({ clear: true });

            void (<PolymorphicConditional as="a" href="/" target="_blank" />);
            void (<PolymorphicConditional as="button" type="button" appearance="clear" clear />);
            void (<MixedPolymorphicConditional as="a" href="/" appearance="clear" clear />);
            void (<PolymorphicConditional as="a" ref={createRef<HTMLAnchorElement>()} />);
            void (<PolymorphicConditional ref={createRef<HTMLInputElement>()} />);
            // @ts-expect-error
            void (<PolymorphicConditional clear />);
            // @ts-expect-error
            void (<PolymorphicConditional as="a" notAProp />);
        });

        it('keeps callback types through ComponentProps and forwardRef wrappers', () => {
            type Props = ComponentProps<typeof PolymorphicConditional>;

            const Wrapper = forwardRef<HTMLInputElement, Props>((props, ref) => (
                <PolymorphicConditional {...props} ref={ref} />
            ));

            void (<Wrapper onChange={(event) => event.currentTarget.value} />);
        });

        it('stays assignable from styled components', () => {
            const StyledPolymorphic: typeof PolymorphicConditional = styled(PolymorphicConditional)``;

            void StyledPolymorphic;
        });
    });
});
