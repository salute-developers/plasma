import sizeStyles from './config/Size.module.css';
import stackStyles from './config/Stack.module.css';
import viewStyles from './config/View.module.css';

const defaults = { size: 'xs', view: 'default' } as const;
const meta = {
    sizes: ['s', 'xs', 'xxs'],
    views: ['default', 'positive', 'warning', 'negative', 'info'],
} as const;
const styles = { size: sizeStyles, view: viewStyles, stack: stackStyles.stack };

export const notificationConfigurations = {
    vertical: {
        defaults: { ...defaults, appearance: 'vertical' },
        runtimeProps: { layout: 'vertical' },
        styles: { ...styles, appearance: sizeStyles.vertical },
        meta,
    },
    horizontal: {
        defaults,
        runtimeProps: { layout: 'horizontal' },
        styles: { ...styles, appearance: sizeStyles.horizontal },
        meta,
    },
} as const;
