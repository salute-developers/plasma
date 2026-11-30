import React from 'react';
import type { Decorator } from '@storybook/react-vite';
import { createGlobalStyle } from 'styled-components';
import {
    plasma_web__light as b2bLight,
    plasma_web__dark as b2bDark,
    plasma_b2c__light as b2cLight,
    plasma_b2c__dark as b2cDark,
} from '@salutejs/plasma-themes';
import { textAccent, textAccentHover, textAccentActive } from '@salutejs/plasma-themes/tokens/plasma_web';
// TODO: убрать вместе с переводом Typography/Old и LineSkeleton на токены plasma_web
import { compatible as compatibleTypo } from '@salutejs/plasma-typo';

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

const CompatibleTypoStyle = createGlobalStyle(compatibleTypo);

const B2B_LIGHT_THEME = 'b2b:light';
const B2B_DARK_THEME = 'b2b:dark';
const B2C_LIGHT_THEME = 'b2c:light';
const B2C_DARK_THEME = 'b2c:dark';

const themes = {
    [B2B_LIGHT_THEME]: createGlobalStyle(b2bLight),
    [B2B_DARK_THEME]: createGlobalStyle(b2bDark),
    [B2C_LIGHT_THEME]: createGlobalStyle(b2cLight),
    [B2C_DARK_THEME]: createGlobalStyle(b2cDark),
};

export const themesList = [B2B_LIGHT_THEME, B2B_DARK_THEME, B2C_LIGHT_THEME, B2C_DARK_THEME];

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
                <CompatibleTypoStyle />

                <Theme />
                <DocumentStyle />
                <Story {...context} />
            </ViewContainer>
        </div>
    );
};
