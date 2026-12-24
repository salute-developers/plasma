import defaultSizeStyles from './config/DefaultSize.module.css';
import defaultViewStyles from './config/DefaultView.module.css';
import coloredTextSizeStyles from './config/ColoredTextSize.module.css';
import coloredTextViewStyles from './config/ColoredTextView.module.css';
import tintedSizeStyles from './config/TintedSize.module.css';
import tintedViewStyles from './config/TintedView.module.css';

const sizes = ['xl', 'l', 'm', 's', 'xs', 'xxs'] as const;
const views = ['default', 'positive', 'warning', 'negative', 'info'] as const;

const defaults = { size: 'm', view: 'default' } as const;
const meta = { sizes, views };

export const toastConfigurations = {
    default: {
        defaults: { ...defaults, appearance: 'default' },
        styles: { size: defaultSizeStyles, view: defaultViewStyles },
        meta,
    },
    coloredText: {
        defaults,
        styles: { size: coloredTextSizeStyles, view: coloredTextViewStyles },
        meta,
    },
    tinted: {
        defaults,
        styles: { size: tintedSizeStyles, view: tintedViewStyles },
        meta,
    },
} as const;
