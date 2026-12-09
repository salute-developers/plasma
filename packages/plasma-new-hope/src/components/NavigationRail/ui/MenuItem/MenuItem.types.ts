import { HTMLAttributes } from 'react';

import { MenuItem } from '../../NavigationRail.types';

export type MenuItemProps = MenuItem & {
    isOpen?: boolean;
} & HTMLAttributes<HTMLDivElement>;
