import { resolveBetaConfiguration, showNotification as showCoreNotification } from '@salutejs/plasma-new-hope/beta';
import type { ShowNotificationOptions as CoreShowNotificationOptions } from '@salutejs/plasma-new-hope/beta';

import { notificationConfigurations } from './Notification.config';

type Configurations = typeof notificationConfigurations;

export type ShowNotificationOptions = Omit<CoreShowNotificationOptions, 'layout'> & {
    appearance?: keyof Configurations;
    size?: Configurations['vertical']['meta']['sizes'][number];
    view?: Configurations['vertical']['meta']['views'][number];
};

export type ShowNotificationProps = (title: string, options?: ShowNotificationOptions) => string;

export const showNotification: ShowNotificationProps = (title, options = {}) => {
    const { appearance, size, view, className, ...rest } = options;
    const { defaults, styles, runtimeProps } = resolveBetaConfiguration(notificationConfigurations, { appearance });
    const configuredProps = {
        ...runtimeProps,
        stackClassName: styles.stack,
        className: [
            styles.appearance,
            styles.size[size ?? defaults.size],
            styles.view[view ?? defaults.view],
            className,
        ]
            .filter(Boolean)
            .join(' '),
    };

    return showCoreNotification(title, { ...rest, ...configuredProps });
};
