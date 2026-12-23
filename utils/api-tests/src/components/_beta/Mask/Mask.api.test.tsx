import * as React from 'react';
import type { ComponentProps, ChangeEventHandler } from 'react';
import { describe, it } from 'node:test';
import { expectTypeOf } from 'expect-type';
import { Input, Mask, maskClasses, maskTokens } from '@salutejs/plasma-new-hope/beta';
import type {
    InputProps,
    MaskDefinitions,
    MaskFormatInput,
    MaskFormatResult,
    MaskFormatter,
    MaskFormatterOptions,
    MaskOptions,
    MaskPatternOptions,
    MaskProps,
    MaskSelection,
    MaskValueChange,
    MaskVisibility,
} from '@salutejs/plasma-new-hope/beta';

type Props = ComponentProps<typeof Mask>;

// Beta-компонент доступен через отдельную точку входа ядра, без конфигураций вертикалей.
describe('Beta Mask API', () => {
    it('Mask options', () => {
        expectTypeOf<Props>().toHaveProperty('mask').toEqualTypeOf<string | MaskOptions | undefined>();
        expectTypeOf<Props>().toHaveProperty('value').toEqualTypeOf<string | undefined>();
        expectTypeOf<Props>().toHaveProperty('defaultValue').toEqualTypeOf<string | undefined>();
        expectTypeOf<Props>().toHaveProperty('type').toEqualTypeOf<'text' | 'tel' | 'search' | 'url' | undefined>();
        expectTypeOf<Props>()
            .toHaveProperty('onValueChange')
            .toEqualTypeOf<((params: MaskValueChange) => void) | undefined>();
        expectTypeOf<MaskPatternOptions['pattern']>().toEqualTypeOf<string>();
        expectTypeOf<MaskPatternOptions['guide']>().toEqualTypeOf<string | undefined>();
        expectTypeOf<MaskPatternOptions['visibility']>().toEqualTypeOf<MaskVisibility | undefined>();
        expectTypeOf<MaskVisibility>().toEqualTypeOf<'focus' | 'always' | 'never'>();
        expectTypeOf<MaskPatternOptions['definitions']>().toEqualTypeOf<MaskDefinitions | undefined>();
        expectTypeOf<MaskDefinitions>().toEqualTypeOf<Readonly<Record<string, RegExp>>>();
        expectTypeOf<MaskPatternOptions['showPrefix']>().toEqualTypeOf<boolean | undefined>();
        expectTypeOf<MaskFormatterOptions['format']>().toEqualTypeOf<MaskFormatter>();
        expectTypeOf<Parameters<MaskFormatter>>().toEqualTypeOf<[MaskFormatInput]>();
        expectTypeOf<ReturnType<MaskFormatter>>().toEqualTypeOf<MaskFormatResult>();
        expectTypeOf<MaskFormatInput>().toEqualTypeOf<{
            value: string;
            selection: MaskSelection;
            input?: string;
        }>();
        expectTypeOf<MaskFormatResult>().toEqualTypeOf<{
            value: string;
            maskedValue?: string;
            selection: MaskSelection;
        }>();
    });

    it('Input presentation and native input attributes', () => {
        expectTypeOf<Props['label']>().toEqualTypeOf<InputProps['label']>();
        expectTypeOf<Props['hint']>().toEqualTypeOf<InputProps['hint']>();
        expectTypeOf<Props>().not.toHaveProperty('indicator');
        expectTypeOf<Props>().toHaveProperty('hasRequiredIndicator').toEqualTypeOf<boolean | undefined>();
        expectTypeOf<Props>().toHaveProperty('requiredPlacement').toEqualTypeOf<'left' | 'right' | undefined>();
        expectTypeOf<Props>().toHaveProperty('optionalText').toEqualTypeOf<string | undefined>();
        expectTypeOf<Props['contentBefore']>().toEqualTypeOf<InputProps['contentBefore']>();
        expectTypeOf<Props['contentAfter']>().toEqualTypeOf<InputProps['contentAfter']>();
        expectTypeOf<Props['rootProps']>().toEqualTypeOf<InputProps['rootProps']>();
        expectTypeOf<Props['onChange']>().toEqualTypeOf<ChangeEventHandler<HTMLInputElement> | undefined>();
        expectTypeOf<Props['onFocus']>().toEqualTypeOf<React.FocusEventHandler<HTMLInputElement> | undefined>();
        expectTypeOf<Props['onBlur']>().toEqualTypeOf<React.FocusEventHandler<HTMLInputElement> | undefined>();
        expectTypeOf<Props['onKeyDown']>().toEqualTypeOf<React.KeyboardEventHandler<HTMLInputElement> | undefined>();
        expectTypeOf<Props['onPaste']>().toEqualTypeOf<React.ClipboardEventHandler<HTMLInputElement> | undefined>();
        expectTypeOf<Props['name']>().toEqualTypeOf<string | undefined>();
        expectTypeOf<Props['inputMode']>().toEqualTypeOf<InputProps['inputMode']>();
        expectTypeOf<Props['aria-label']>().toEqualTypeOf<string | undefined>();
        expectTypeOf<React.ComponentPropsWithRef<typeof Mask>['ref']>().toEqualTypeOf<
            React.Ref<HTMLInputElement> | undefined
        >();
    });

    it('Pattern and formatter are mutually exclusive', () => {
        const format: MaskFormatter = ({ value, selection }) => ({ value, selection });
        expectTypeOf<Props>({ mask: '00/00/0000' });
        expectTypeOf<Props>({ mask: { pattern: '00/00/0000', guide: 'DD/MM/YYYY', visibility: 'always' } });
        expectTypeOf<Props>({ mask: { pattern: 'XX-00', definitions: { X: /[A-Z]/ }, showPrefix: true } });
        expectTypeOf<Props>({ mask: { format, visibility: 'never' } });
        // @ts-expect-error Pattern and formatter describe different modes.
        expectTypeOf<Props>({ mask: { pattern: '00', format } });
        // @ts-expect-error A formatter does not use pattern guide settings.
        expectTypeOf<Props>({ mask: { format, guide: '_' } });
        // @ts-expect-error Pattern is required for pattern settings.
        expectTypeOf<Props>({ mask: { guide: '_' } });
        // @ts-expect-error Visibility is a fixed union.
        expectTypeOf<Props>({ mask: { pattern: '00', visibility: 'auto' } });
        // @ts-expect-error Definitions use regular expressions.
        expectTypeOf<Props>({ mask: { pattern: 'XX', definitions: { X: 'A-Z' } } });
    });

    it('Legacy flat settings are not part of the new contract', () => {
        expectTypeOf<
            Extract<
                keyof Props,
                'maskChar' | 'maskString' | 'maskFormat' | 'showMask' | 'alwaysShowMask' | 'showStartChars' | 'reformat'
            >
        >().toEqualTypeOf<never>();
        // @ts-expect-error Guide settings belong to mask.
        void (<Mask mask="00" maskChar="_" />);
        // @ts-expect-error Visibility settings belong to mask.
        void (<Mask mask="00" alwaysShowMask />);
        // @ts-expect-error Custom formatting belongs to mask.format.
        void (<Mask reformat={({ value, selection }) => ({ value, selection })} />);
    });

    it('Public style API', () => {
        expectTypeOf(maskTokens.placeholderColor).toEqualTypeOf<string>();
        expectTypeOf(maskTokens.selectionBackgroundColor).toEqualTypeOf<string>();
        expectTypeOf(maskClasses.input).toEqualTypeOf<string>();
    });

    it('Controlled and uncontrolled use', () => {
        () => {
            const [value, setValue] = React.useState('3010181');
            const ref = React.useRef<HTMLInputElement>(null);
            return (
                <Mask
                    ref={ref}
                    mask={{ pattern: '00000 000 000000000000', visibility: 'always' }}
                    value={value}
                    label={{ value: 'Счёт' }}
                    onValueChange={(next) => setValue(next.value)}
                />
            );
        };
        void (<Mask mask={{ pattern: '00/00/0000', guide: 'DD/MM/YYYY' }} defaultValue="1206" />);
        void (<Mask mask="+7 000 000-00-00" type="tel" inputMode="tel" />);
        void (<Mask mask={{ format: ({ value, selection }) => ({ value: value.toUpperCase(), selection }) }} />);
        const props: MaskProps = { value: '', onChange: (event) => event.currentTarget.focus() };
        void props;
        // @ts-expect-error Mask values are strings, not numbers.
        void (<Mask value={123} />);
        // @ts-expect-error Numeric inputs do not support the selection API.
        void (<Mask type="number" />);
        // @ts-expect-error The native renderer is owned by Mask.
        void (<Mask renderInput={() => null} />);
    });

    it('Input render slot keeps native props and ref typed', () => {
        void (
            <Input
                renderInput={({ ref, ...props }) => (
                    <div>
                        <input {...props} ref={ref} />
                    </div>
                )}
            />
        );
    });
});
