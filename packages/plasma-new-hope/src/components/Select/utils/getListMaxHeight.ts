import { getHeightAsNumber } from 'src/utils';

import type { SelectProps } from '../Select.types';

import { getCorrectHeight } from './getCorrectHeight';

export const getListMaxHeight = (listMaxHeight?: SelectProps['listMaxHeight'], virtual = false): string => {
    // У виртуальных списков числовой лимит задаётся в px, у обычных — в rem.
    if (virtual && (!listMaxHeight || typeof listMaxHeight === 'number')) {
        return `${getHeightAsNumber(listMaxHeight)}px`;
    }

    return listMaxHeight ? getCorrectHeight(listMaxHeight) : 'none';
};
