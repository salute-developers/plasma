import type { InputProps } from '../Input';

export type TextFieldLabelPlacement = NonNullable<NonNullable<InputProps['label']>['placement']>;

export type TextFieldProps = Omit<InputProps, 'chips' | 'hidePlaceholderOnChips' | 'indicator'> & {
    /**
     * Отображать индикатор обязательности поля. Не включает нативную валидацию required.
     * Имеет приоритет над optionalText.
     * @default false
     */
    requiredIndicator?: boolean;
    /**
     * Положение индикатора обязательности относительно подписи или поля.
     * @default right
     */
    requiredPlacement?: 'left' | 'right';
    /**
     * Подпись необязательного поля. Скрывается при requiredIndicator=true.
     */
    optionalText?: string;
};
