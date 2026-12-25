import React from 'react';
import { createGlobalStyle } from 'styled-components';

import {
    plasma_b2c_default__light,
    plasma_b2c_default__dark,
    textAccent,
    textAccentHover,
    textAccentActive,
} from '@sddsjs/plasma_b2c';

import { ViewContainer } from '../src/components/ViewContainer/ViewContainer';

/* stylelint-disable */
const DocumentStyle = createGlobalStyle`
    html:root {
        min-height: 100vh;
        background-color: var(--background-primary);
    }

    a {
        color: ${textAccent};
        text-decoration: underline;

        &:hover {
            color: ${textAccentHover};
        }

        &:active {
            color: ${textAccentActive};
        }
    }
`;
/* stylelint-enable */

const themes = {
    light: createGlobalStyle(plasma_b2c_default__light),
    dark: createGlobalStyle(plasma_b2c_default__dark),
};

export const DEFAULT_MODE = 'default';
export const ON_DARK_MODE = 'onDark';
export const ON_LIGHT_MODE = 'onLight';

type ViewType = {
    style?: object;
    view?: 'onDark' | 'onLight';
};

const viewMap: Record<string, ViewType> = {
    default: {
        style: undefined,
        view: undefined,
    },
    onDark: {
        style: {
            background: '#1a1a1a',
            color: 'white',
            margin: '3rem',
            'border-radius': '1rem',
        },
        view: 'onDark',
    },
    onLight: {
        style: {
            background: '#ededed',
            color: 'black',
            margin: '3rem',
            'border-radius': '1rem',
        },
        view: 'onLight',
    },
};

export const withTheme = (Story, context) => {
    const Theme = themes[context.globals.theme];
    const viewContainerType = viewMap[context.globals.viewContainer];

    return (
        <div style={viewContainerType.style}>
            <ViewContainer view={viewContainerType.view}>
                <Theme />
                <DocumentStyle />
                <Story {...context} />
            </ViewContainer>
        </div>
    );
};
