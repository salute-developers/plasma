import { ReactNode, HTMLAttributes } from 'react';

import { MenuItem } from '../../NavigationRail.types';

export type SectionProps = {
    items: MenuItem[];
    label?: ReactNode;
    isOpen?: boolean;
    hasDivider?: boolean;
} & HTMLAttributes<HTMLDivElement>;
