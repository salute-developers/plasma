import cls from 'classnames';

import { showNotification as showCoreNotification } from '../../../../components/_beta/Notification';
import type { ShowNotificationOptions as CoreShowNotificationOptions } from '../../../../components/_beta/Notification';
import { resolveBetaConfiguration } from '../../../../engines/betaConfig';

import { notificationConfigurations } from './Notification.config';

export { hideNotification } from '../../../../components/_beta/Notification';

type Appearance = keyof typeof notificationConfigurations;
type Meta = typeof notificationConfigurations[Appearance]['meta'];
type Variants = {
    appearance?: Appearance;
    size?: Meta['sizes'][number];
    view?: Meta['views'][number];
    className?: string;
};

const getConfiguredProps = ({ appearance, size, view, className }: Variants) => {
    const { defaults, runtimeProps, styles } = resolveBetaConfiguration(notificationConfigurations, { appearance });
    const resolvedSize = size ?? defaults.size;
    return {
        ...runtimeProps,
        stackClassName: styles.stack,
        className: cls(
            styles.commonSize[resolvedSize],
            styles.size[resolvedSize],
            styles.view[view ?? defaults.view],
            className,
        ),
    };
};

export type ShowNotificationOptions = Omit<CoreShowNotificationOptions, 'layout' | 'stackClassName'> & Variants;

export const showNotification = (title: string, options: ShowNotificationOptions = {}) => {
    const { appearance, size, view, className, ...rest } = options;
    return showCoreNotification(title, { ...rest, ...getConfiguredProps({ appearance, size, view, className }) });
};
