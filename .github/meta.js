const commonScope = [
    'plasma-icons',
    'plasma-sb-utils',
    'plasma-tokens',
    'plasma-tokens-utils',
    'plasma-themes',
    'core-themes',
    'plasma-colors',
];

module.exports = {
    'plasma-homeds': {
        scope: [...commonScope, 'plasma-new-hope'],
        required: ['plasma-sb-utils', 'plasma-new-hope', 'core-themes'],
    },
    'plasma-giga': {
        scope: [...commonScope, 'plasma-new-hope'],
        required: ['plasma-sb-utils', 'plasma-new-hope', 'core-themes'],
    },
    'plasma-asdk': {
        scope: [...commonScope, 'plasma-tokens-b2b', 'plasma-typo', 'plasma-themes', 'plasma-new-hope'],
        required: ['plasma-sb-utils', 'plasma-new-hope', 'core-themes'],
        themes: 'plasma-themes',
    },
    'plasma-b2c': {
        scope: [...commonScope, 'plasma-new-hope'],
        required: ['plasma-sb-utils', 'plasma-new-hope'],
    },
    'plasma-new-hope': {
        scope: [...commonScope, 'plasma-themes'],
        required: ['plasma-sb-utils', 'core-themes', 'plasma-themes'],
    },
    'plasma-web': {
        scope: [...commonScope, 'plasma-new-hope'],
        required: ['plasma-sb-utils', 'plasma-new-hope'],
    },
    'sdds-serv': {
        scope: [...commonScope, 'plasma-new-hope'],
        required: ['plasma-sb-utils', 'plasma-new-hope', 'core-themes'],
    },
    'sdds-giga-science': {
        scope: [...commonScope, 'plasma-new-hope'],
        required: ['plasma-sb-utils', 'plasma-new-hope', 'core-themes'],
    },
    'sdds-india': {
        scope: [...commonScope, 'plasma-new-hope'],
        required: ['plasma-sb-utils', 'plasma-new-hope', 'core-themes'],
    },
    'sdds-dfa': {
        scope: [...commonScope, 'plasma-new-hope'],
        required: ['plasma-sb-utils', 'plasma-new-hope', 'core-themes'],
    },
    'sdds-scpl': {
        scope: [...commonScope, 'plasma-new-hope'],
        required: ['plasma-icons', 'plasma-sb-utils', 'plasma-new-hope'],
    },
    'sdds-cs': {
        scope: [...commonScope, 'plasma-new-hope'],
        required: ['plasma-sb-utils', 'plasma-new-hope', 'core-themes'],
    },
    'sdds-finai': {
        scope: [...commonScope, 'plasma-new-hope'],
        required: ['plasma-sb-utils', 'plasma-new-hope', 'core-themes'],
    },
    'sdds-insol': {
        scope: [...commonScope, 'sdds-themes', 'plasma-new-hope'],
        required: ['plasma-sb-utils', 'plasma-new-hope', 'sdds-themes'],
        themes: 'sdds-themes',
    },
    'sdds-insol-next': {
        scope: [...commonScope, 'plasma-new-hope'],
        required: ['plasma-sb-utils', 'plasma-new-hope'],
    },
    'sdds-netology': {
        scope: [...commonScope, 'plasma-new-hope'],
        required: ['plasma-sb-utils', 'plasma-new-hope', 'core-themes'],
    },
    'sdds-scan': {
        scope: [...commonScope, 'plasma-new-hope'],
        required: ['plasma-sb-utils', 'plasma-new-hope', 'core-themes'],
    },
    'sdds-bizcom': {
        scope: [...commonScope, 'plasma-new-hope'],
        required: ['plasma-sb-utils', 'plasma-new-hope', 'core-themes'],
    },
    'sdds-platform-ai': {
        scope: [...commonScope, 'plasma-new-hope'],
        required: ['plasma-sb-utils', 'plasma-new-hope', 'core-themes'],
    },
    'sdds-os': {
        scope: [...commonScope, 'plasma-new-hope'],
        required: ['plasma-sb-utils', 'plasma-new-hope', 'core-themes'],
    },
    'sdds-sbcom': {
        scope: [...commonScope, 'plasma-new-hope'],
        required: ['plasma-sb-utils', 'plasma-new-hope', 'core-themes'],
    },
    'sdds-vc': {
        scope: [...commonScope, 'plasma-new-hope'],
        required: ['plasma-sb-utils', 'plasma-new-hope', 'core-themes'],
    },
    'sdds-icons': {
        scope: [],
        required: [],
    },
};
