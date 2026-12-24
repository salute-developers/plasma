import cls from 'classnames';

import { hideToast, showToast as showCoreToast } from '../../../../components/_beta/Toast';
import type { ShowToastOptions as CoreShowToastOptions } from '../../../../components/_beta/Toast';
import { resolveBetaConfiguration } from '../../../../engines/betaConfig';

import { toastConfigurations } from './Toast.config';

type Configurations = typeof toastConfigurations;

export type ShowToastOptions = CoreShowToastOptions & {
    appearance?: keyof Configurations;
    size?: Configurations['default']['meta']['sizes'][number];
    view?: Configurations['default']['meta']['views'][number];
};

export const showToast = (text: string, options: ShowToastOptions = {}) => {
    const { appearance, size, view, className, ...rest } = options;
    const { defaults, styles } = resolveBetaConfiguration(toastConfigurations, { appearance });

    return showCoreToast(text, {
        ...rest,
        className: cls(styles.size[size ?? defaults.size], styles.view[view ?? defaults.view], className),
    });
};

export { hideToast };
