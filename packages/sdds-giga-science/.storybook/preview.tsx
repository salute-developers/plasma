import type { Preview } from '@storybook/react-vite';

import storybookTheme from './theme';
import { docsPage } from './docsPage';
import {
    withTheme,
    GIGA_SCIENCE_LIGHT_THEME,
    GIGA_SCIENCE_DARK_THEME,
    GIGA_SCIENCE_MALACHITE_DARK_THEME,
    GIGA_SCIENCE_MALACHITE_LIGHT_THEME,
    DEFAULT_MODE,
    ON_DARK_MODE,
    ON_LIGHT_MODE,
} from './decoratorThemes';
import { withToast } from './decoratorToast';
import { withReactStrictMode, reactStrictModePreviewOption, disabledToolsParameters } from '@salutejs/plasma-sb-utils';

// Workaround: to make VoiceOver read Russian text properly
if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('lang', 'ru');
}

const preview: Preview = {
    decorators: [withTheme, withToast, withReactStrictMode],
    globalTypes: {
        theme: {
            description: 'Global theme for components',
            defaultValue: GIGA_SCIENCE_LIGHT_THEME,
            toolbar: {
                title: 'Theme',
                items: [
                    GIGA_SCIENCE_LIGHT_THEME,
                    GIGA_SCIENCE_DARK_THEME,
                    GIGA_SCIENCE_MALACHITE_LIGHT_THEME,
                    GIGA_SCIENCE_MALACHITE_DARK_THEME,
                ],
            },
        },
        viewContainer: {
            description: 'ViewContainer mode for components',
            defaultValue: DEFAULT_MODE,
            toolbar: {
                title: 'ViewContainer',
                items: [DEFAULT_MODE, ON_DARK_MODE, ON_LIGHT_MODE],
            },
        },
        ...reactStrictModePreviewOption,
    },
    initialGlobals: {
        theme: GIGA_SCIENCE_LIGHT_THEME,
        viewContainer: DEFAULT_MODE,
    },
    parameters: {
        ...disabledToolsParameters,
        docs: {
            page: docsPage,
            theme: storybookTheme,
            source: { type: 'code' },
        },
        options: {
            storySort: {
                method: 'alphabetical',
                order: ['About', 'Tokens', 'Layout', '*', 'Hooks'],
            },
        },
        viewport: {
            options: {
                375: {
                    name: '375x812',
                    styles: {
                        width: '375px',
                        height: '812px',
                    },
                },
                768: {
                    name: '768x576',
                    styles: {
                        width: '768px',
                        height: '576px',
                    },
                },
                1024: {
                    name: '1024x768',
                    styles: {
                        width: '1024px',
                        height: '768px',
                    },
                },
                1920: {
                    name: '1920x1080',
                    styles: {
                        width: '1920px',
                        height: '1080px',
                    },
                },
            },
        },
    },
};

export default preview;
