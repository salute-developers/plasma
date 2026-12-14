import type { AriaAttributes } from 'react';

import { ItemOption } from '../../../../Combobox.types';

export interface Props {
    item: ItemOption;
    pathToItem: number[];
}

/**
 * Строка дерева без потомков. Положение и состояние строки приходят снаружи:
 * вложенное дерево берёт их из контекста, виртуализированное — из плоского списка.
 */
export interface ItemRowProps
    extends Pick<AriaAttributes, 'aria-level' | 'aria-setsize' | 'aria-posinset' | 'aria-expanded'> {
    item: ItemOption;
    depth: number;
    isOpened: boolean;
    isFocused: boolean;
}
