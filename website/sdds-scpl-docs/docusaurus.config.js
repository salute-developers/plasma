import { themes } from 'prism-react-renderer';
import path from 'node:path';
import { withCustomConfig } from 'react-docgen-typescript';
import fg from 'fast-glob';

const prefix = process.env.PREFIX ? `/${process.env.PREFIX}` : '';

/** @type {import('@docusaurus/types').DocusaurusConfig} */
module.exports = {
    title: 'SDDS SCPL',
    url: 'https://plasma.sberdevices.ru',
    baseUrl: `${prefix}/sdds-scpl/`,
    favicon: 'images/favicon.png',
    trailingSlash: true,
    themes: ['@docusaurus/theme-live-codeblock'],
    future: {
        v4: true,
        faster: { gitEagerVcs: false },
    },
    themeConfig: {
        navbar: {
            title: 'SDDS SCPL',
            logo: { alt: 'Plasma', src: 'images/plasma-logo.png' },
            items: [{ type: 'docSidebar', sidebarId: 'tutorialSidebar', label: 'Документация', position: 'left' }],
        },
        prism: { theme: themes.github, darkTheme: themes.dracula },
        colorMode: { respectPrefersColorScheme: true },
    },
    presets: [
        [
            '@docusaurus/preset-classic',
            {
                docs: { routeBasePath: '/', sidebarPath: require.resolve('./sidebars.js') },
                theme: { customCss: require.resolve('./src/css/custom.css') },
                blog: false,
            },
        ],
    ],
    plugins: [
        function docgenPlugin() {
            // Плагин генерации документации
            return {
                name: 'docusaurus-plugin-react-docgen-typescript',
                async loadContent() {
                    // Загрузка компонентов для документации
                    return withCustomConfig(path.resolve(__dirname, 'tsconfig.json'), {
                        shouldExtractLiteralValuesFromEnum: true,
                        shouldRemoveUndefinedFromOptional: true,
                    }).parse(
                        await fg([
                            '../../packages/sdds-scpl/src/**/*.{ts,tsx}',
                            '!../../packages/sdds-scpl/src/**/*.stories.*',
                        ]),
                    );
                },
                configureWebpack(config) {
                    return {
                        resolve: {
                            alias: {
                                '@docgen': path.join(
                                    config.resolve.alias['@generated'],
                                    'docusaurus-plugin-react-docgen-typescript',
                                    'default',
                                ),
                            },
                        },
                    };
                },
                async contentLoaded({ content, actions }) {
                    const components = new Map();

                    content.forEach((module) => {
                        const { displayName, description, props } = module;

                        if (
                            /^[A-Z]/.test(displayName) &&
                            displayName !== 'Default' &&
                            (props || description) &&
                            !components.has(displayName)
                        ) {
                            components.set(displayName, module);
                        }
                    });

                    await Promise.all(
                        [...components.values()].map((component) =>
                            actions.createData(
                                `${component.displayName}.json`,
                                JSON.stringify({
                                    props: Object.entries(component.props).reduce(
                                        (acc, [key, { declarations, ...rest }]) => ({
                                            ...acc,
                                            [key]: rest,
                                        }),
                                        {},
                                    ),
                                    description: component.description,
                                }),
                            ),
                        ),
                    );
                },
            };
        },
        function aliasPlugin() {
            return {
                name: 'docusaurus-plugin-aliases',
                configureWebpack() {
                    return {
                        resolve: {
                            symlinks: false,
                            alias: {
                                react: path.dirname(require.resolve('react/package.json', { paths: [__dirname] })),
                                'react-dom': path.dirname(
                                    require.resolve('react-dom/package.json', { paths: [__dirname] }),
                                ),
                                'styled-components': path.dirname(
                                    require.resolve('styled-components/package.json', { paths: [__dirname] }),
                                ),
                            },
                        },
                    };
                },
            };
        },
    ],
    markdown: {
        format: 'detect',
        mdx1Compat: { comments: true, admonitions: true, headingIds: true },
    },
};
