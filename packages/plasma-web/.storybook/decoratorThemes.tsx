import React from 'react';
import type { Decorator } from '@storybook/react-vite';
import { createGlobalStyle } from 'styled-components';
import {
    plasma_web_default__light as b2bLight,
    plasma_web_default__dark as b2bDark,
    textAccent,
    textAccentHover,
    textAccentActive,
} from '@sddsjs/plasma_web';

import { ViewContainer } from '../src';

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

const B2B_LIGHT_THEME = 'b2b:light';
const B2B_DARK_THEME = 'b2b:dark';

const themes = {
    [B2B_LIGHT_THEME]: createGlobalStyle(b2bLight),
    [B2B_DARK_THEME]: createGlobalStyle(b2bDark),
};

export const themesList = [B2B_LIGHT_THEME, B2B_DARK_THEME];

type ViewType = {
    style?: object;
    view?: 'onDark' | 'onLight';
};

export const DEFAULT_MODE = 'default';
export const ON_DARK_MODE = 'onDark';
export const ON_LIGHT_MODE = 'onLight';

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

export const withTheme: Decorator = (Story, context) => {
    const Theme = themes[context.globals.theme] || themes[B2B_LIGHT_THEME];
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
