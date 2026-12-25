import sizeStyles from './config/Size.module.css';
import viewStyles from './config/View.module.css';

const defaults = { size: 'm', view: 'default' } as const;
const meta = { sizes: ['m'], views: ['default', 'positive', 'warning', 'negative', 'info'] } as const;
const styles = { size: sizeStyles, view: viewStyles };

export const toastConfigurations = {
    default: {
        defaults: { ...defaults, appearance: 'default' },
        styles: { ...styles, appearance: viewStyles.solid },
        meta,
    },
    coloredText: {
        defaults,
        styles: { ...styles, appearance: viewStyles.coloredText },
        meta,
    },
    tinted: {
        defaults,
        styles: { ...styles, appearance: viewStyles.tinted },
        meta,
    },
} as const;
