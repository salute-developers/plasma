import type { InputProps } from '../Input';

export type TextFieldLabelPlacement = NonNullable<NonNullable<InputProps['label']>['placement']>;

/**
 * Служебные значения поведения TextField, которые конфигурация передаёт отдельно от вариаций оформления.
 */
export type TextFieldRuntimeProps = {
    /**
     * Положение подписи в разметке поля.
     * @internal
     */
    labelPlacement?: TextFieldLabelPlacement;
};

export type TextFieldProps = Omit<InputProps, 'chips' | 'hidePlaceholderOnChips' | 'indicator'> & {
    /**
     * Канал поведения от конфигурации компонента.
     * @internal
     */
    _runtimeProps?: TextFieldRuntimeProps;
    /**
     * Отображать индикатор обязательности поля. Не включает нативную валидацию required.
     * Имеет приоритет над optionalText.
     * @default false
     */
    hasRequiredIndicator?: boolean;
    /**
     * Положение индикатора обязательности относительно подписи или поля.
     * @default right
     */
    requiredPlacement?: 'left' | 'right';
    /**
     * Подпись необязательного поля. Скрывается при hasRequiredIndicator=true.
     */
    optionalText?: string;
};
