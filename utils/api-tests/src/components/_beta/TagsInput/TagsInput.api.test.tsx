import * as React from 'react';
import type { ComponentProps, CSSProperties, ReactNode } from 'react';
import { describe, it } from 'node:test';
import { expectTypeOf } from 'expect-type';
import { TagsInput, tagsInputTokens, tagsInputClasses } from '@salutejs/plasma-new-hope/beta';
import type { InputProps, InputChip, TagsInputProps } from '@salutejs/plasma-new-hope/beta';

type Props = ComponentProps<typeof TagsInput>;
type Chips = NonNullable<Props['chips']>;
type LabelPlacement = NonNullable<NonNullable<Props['label']>['placement']>;

describe('Beta TagsInput API', () => {
    it('Common', () => {
        expectTypeOf<Props['label']>().toEqualTypeOf<InputProps['label']>();
        expectTypeOf<NonNullable<Props['label']>>().toHaveProperty('value').toEqualTypeOf<string | undefined>();
        expectTypeOf<LabelPlacement>().toEqualTypeOf<'outer' | 'inner' | 'none'>();
        expectTypeOf<NonNullable<Props['label']>>()
            .toHaveProperty('keepPlaceholder')
            .toEqualTypeOf<boolean | undefined>();
        expectTypeOf<Props>().toHaveProperty('hasRequiredIndicator').toEqualTypeOf<boolean | undefined>();
        expectTypeOf<Props>().toHaveProperty('requiredPlacement').toEqualTypeOf<'left' | 'right' | undefined>();
        expectTypeOf<Props>().toHaveProperty('optionalText').toEqualTypeOf<string | undefined>();
        expectTypeOf<Props>().toHaveProperty('caption').toEqualTypeOf<ReactNode>();
        expectTypeOf<Props>().toHaveProperty('counter').toEqualTypeOf<ReactNode>();
        expectTypeOf<Props>().toHaveProperty('titleCaption').toEqualTypeOf<ReactNode>();
        expectTypeOf<Props>().toHaveProperty('contentBefore').toEqualTypeOf<ReactNode>();
        expectTypeOf<Props>().toHaveProperty('contentAfter').toEqualTypeOf<ReactNode>();
        expectTypeOf<Props>().toHaveProperty('textBefore').toEqualTypeOf<string | undefined>();
        expectTypeOf<Props>().toHaveProperty('textAfter').toEqualTypeOf<string | undefined>();
        expectTypeOf<Props['hint']>().toEqualTypeOf<InputProps['hint']>();
        expectTypeOf<Props['rootProps']>().toEqualTypeOf<InputProps['rootProps']>();
        expectTypeOf<Props>().toHaveProperty('hidePlaceholderOnChips').toEqualTypeOf<boolean | undefined>();
        expectTypeOf<Props>().toHaveProperty('singleLine').toEqualTypeOf<boolean | undefined>();
        expectTypeOf<Props>().toHaveProperty('textOverflow').toEqualTypeOf<'ellipsis' | 'none' | undefined>();
        expectTypeOf<Props>().toHaveProperty('maxHeight').toEqualTypeOf<CSSProperties['maxHeight']>();
        expectTypeOf<Props>().not.toHaveProperty('indicator');
        expectTypeOf<Props>().not.toHaveProperty('labelPlacement');
        expectTypeOf<Props>().not.toHaveProperty('keepPlaceholder');
    });

    it('Chips', () => {
        expectTypeOf<Props['chips']>().toEqualTypeOf<InputProps['chips']>();
        expectTypeOf<Chips>().toHaveProperty('value').toEqualTypeOf<InputChip[] | undefined>();
        expectTypeOf<InputChip>().toHaveProperty('value').toEqualTypeOf<string>();
        expectTypeOf<InputChip>().toHaveProperty('label').toEqualTypeOf<string>();
        expectTypeOf<Chips>().toHaveProperty('onRemove').toEqualTypeOf<((value: string) => void) | undefined>();
        expectTypeOf<Chips>().toHaveProperty('maxWidth').toEqualTypeOf<CSSProperties['maxWidth']>();
        expectTypeOf<Chips>().toHaveProperty('containerMaxWidth').toEqualTypeOf<CSSProperties['maxWidth']>();
        expectTypeOf<Chips>()
            .toHaveProperty('renderCounter')
            .toEqualTypeOf<((count: number) => ReactNode) | undefined>();
        expectTypeOf<Chips>().toHaveProperty('clickArea').toEqualTypeOf<'full' | 'close-icon' | undefined>();
        expectTypeOf<Chips>().not.toHaveProperty('singleLine');
        expectTypeOf<TagsInputProps>({ chips: { value: [{ value: 'id', label: 'Подпись' }] } });
        // @ts-expect-error Чипы имеют отдельные значение и подпись.
        expectTypeOf<TagsInputProps>({ chips: { value: ['Подпись'] } });
        // @ts-expect-error Однострочный режим пока не входит в API.
        expectTypeOf<TagsInputProps>({ chips: { singleLine: true } });
        // @ts-expect-error Label используется как объект во всех полях.
        expectTypeOf<TagsInputProps>({ label: 'Подпись' });
    });

    it('HTMLInputElement', () => {
        expectTypeOf<Props>().toHaveProperty('id').toEqualTypeOf<string | undefined>();
        expectTypeOf<Props>().toHaveProperty('className').toEqualTypeOf<string | undefined>();
        expectTypeOf<Props>().toHaveProperty('style').toEqualTypeOf<CSSProperties | undefined>();
        expectTypeOf<Props>().toHaveProperty('value').toEqualTypeOf<string | number | readonly string[] | undefined>();
        expectTypeOf<Props>()
            .toHaveProperty('defaultValue')
            .toEqualTypeOf<string | number | readonly string[] | undefined>();
        expectTypeOf<Props>().toHaveProperty('disabled').toEqualTypeOf<boolean | undefined>();
        expectTypeOf<Props>().toHaveProperty('readOnly').toEqualTypeOf<boolean | undefined>();
        expectTypeOf<Props>()
            .toHaveProperty('onChange')
            .toEqualTypeOf<React.ChangeEventHandler<HTMLInputElement> | undefined>();
        expectTypeOf<Props>()
            .toHaveProperty('onKeyDown')
            .toEqualTypeOf<React.KeyboardEventHandler<HTMLInputElement> | undefined>();
    });

    it('Style API', () => {
        expectTypeOf<typeof tagsInputTokens>().toHaveProperty('caretColor').toEqualTypeOf<string>();
        expectTypeOf<typeof tagsInputTokens>().toHaveProperty('chipHeight').toEqualTypeOf<string>();
        expectTypeOf<typeof tagsInputTokens>().toHaveProperty('chipTextPaddingInline').toEqualTypeOf<string>();
        expectTypeOf<typeof tagsInputTokens>().toHaveProperty('contentPaddingTop').toEqualTypeOf<string>();
        expectTypeOf<typeof tagsInputTokens>().toHaveProperty('backgroundColorDisabled').toEqualTypeOf<string>();
        expectTypeOf<typeof tagsInputClasses>().toHaveProperty('tagsInputRoot').toEqualTypeOf<string>();
    });

    it('Controlled example', () => {
        () => {
            const [text, setText] = React.useState('');
            const [chips, setChips] = React.useState<InputChip[]>([{ value: 'first', label: 'Первый' }]);
            return (
                <TagsInput
                    label={{ value: 'Теги', placement: 'inner', keepPlaceholder: true }}
                    placeholder="Введите тег"
                    value={text}
                    onChange={(event) => setText(event.currentTarget.value)}
                    chips={{
                        value: chips,
                        maxWidth: 160,
                        containerMaxWidth: 240,
                        renderCounter: (count) => `Скрыто: ${count}`,
                        onRemove: (value) => setChips((previous) => previous.filter((chip) => chip.value !== value)),
                    }}
                    hasRequiredIndicator
                    optionalText="Необязательно"
                    maxHeight={160}
                    singleLine
                    textOverflow="none"
                />
            );
        };
    });
});
