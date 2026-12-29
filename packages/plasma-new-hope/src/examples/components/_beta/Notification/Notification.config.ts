import commonSizeStyles from './config/Size.module.css';
import stackStyles from './config/Stack.module.css';
import horizontalSizeStyles from './config/HorizontalSize.module.css';
import verticalSizeStyles from './config/VerticalSize.module.css';
import viewStyles from './config/View.module.css';

const defaults = { size: 'm', view: 'default' } as const;
const meta = {
    sizes: ['xl', 'l', 'm', 's', 'xs'],
    views: ['default', 'positive', 'warning', 'negative', 'info'],
} as const;
const commonStyles = { commonSize: commonSizeStyles, view: viewStyles, stack: stackStyles.stack };

export const notificationConfigurations = {
    vertical: {
        defaults: { ...defaults, appearance: 'vertical' },
        runtimeProps: { layout: 'vertical' },
        styles: { ...commonStyles, size: verticalSizeStyles },
        meta,
    },
    horizontal: {
        defaults,
        runtimeProps: { layout: 'horizontal' },
        styles: { ...commonStyles, size: horizontalSizeStyles },
        meta,
    },
} as const;
