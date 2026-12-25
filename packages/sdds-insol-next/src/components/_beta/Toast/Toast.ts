import { resolveBetaConfiguration, showToast as showCoreToast } from '@salutejs/plasma-new-hope/beta';
import type { ShowToastOptions as CoreShowToastOptions } from '@salutejs/plasma-new-hope/beta';

import { toastConfigurations } from './Toast.config';

type Configurations = typeof toastConfigurations;

export type ShowToastOptions = CoreShowToastOptions & {
    appearance?: keyof Configurations;
    size?: Configurations['default']['meta']['sizes'][number];
    view?: Configurations['default']['meta']['views'][number];
};

export type ShowToastProps = (text: string, options?: ShowToastOptions) => string;

export const showToast: ShowToastProps = (text, options = {}) => {
    const { appearance, size, view, className, ...rest } = options;
    const { defaults, styles } = resolveBetaConfiguration(toastConfigurations, { appearance });

    return showCoreToast(text, {
        ...rest,
        className: [
            styles.appearance,
            styles.size[size ?? defaults.size],
            styles.view[view ?? defaults.view],
            className,
        ]
            .filter(Boolean)
            .join(' '),
    });
};
