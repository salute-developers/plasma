import type { CSSProperties } from 'react';

import type { InputProps } from '../Input';

export type TagsInputLabelPlacement = NonNullable<NonNullable<InputProps['label']>['placement']>;

export type TagsInputRuntimeProps = {
    /**
     * Положение подписи в разметке поля.
     * @internal
     */
    labelPlacement?: TagsInputLabelPlacement;
};

/**
 * Поле с чипами. Текст ввода и список чипов управляются независимо.
 * Создание чипов и обновление списка остаются у потребителя.
 */
export type TagsInputProps = Omit<InputProps, 'indicator' | 'textBefore' | 'textAfter'> & {
    /**
     * Максимальная высота области чипов и поля ввода. При превышении появляется вертикальный скролл.
     */
    maxHeight?: CSSProperties['maxHeight'];
    /**
     * Канал поведения от конфигурации компонента.
     * @internal
     */
    _runtimeProps?: TagsInputRuntimeProps;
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
