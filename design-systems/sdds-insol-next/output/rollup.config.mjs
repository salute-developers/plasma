import path from 'path';
import { createRequire } from 'module'
import { createFilter } from '@rollup/pluginutils'

import { nodeResolve } from '@rollup/plugin-node-resolve';

import linaria from '@linaria/rollup';
import { babel } from '@rollup/plugin-babel';

import styles from "@ironkinoko/rollup-plugin-styles";

const inputDir = 'src-css';
const require = createRequire(import.meta.url)

export default {
    input: path.join(inputDir, 'index.ts'),
    treeshake: {
        propertyReadSideEffects: false,
    },
    output: [{
        preserveModules: true,
        dir: './es',
        format: 'es',
        freeze: false,
        esModule: true,
        sourcemap: true,
        exports: 'named',
        assetFileNames: "[name][extname]",
    }, {
        preserveModules: true,
        dir: './',
        format: 'cjs',
        freeze: false,
        esModule: true,
        sourcemap: true,
        exports: 'named',
        assetFileNames: "[name][extname]",
        interop: 'auto',
    }],
    external: (id) => {
        if (id.startsWith('regenerator-runtime') || id === 'tslib') {
            return false;
        }

        return !id.startsWith('.') && !path.isAbsolute(id);
    },
    plugins: [
        linaria({
            exclude: ['plasma-core/src/collectPackageInfo.ts'],
            // Правила linaria по умолчанию исполняют CJS из node_modules целиком: из индекса ядра это тянет CodeArea
            // с react-syntax-highlighter, который в песочнице linaria падает. Ядро вычисляется с вырезанием
            // неиспользуемого (shaker), как в рабочей области plasma, где ядро подключено не из node_modules.
            rules: [
                { action: require.resolve('@linaria/shaker') },
                { test: /[\\/]node_modules[\\/]/, action: 'ignore' },
                { test: /[\\/]node_modules[\\/]@salutejs[\\/]plasma-new-hope[\\/]/, action: require.resolve('@linaria/shaker') },
            ],
            tagResolver: (source, tag) => {
                if (source === '@salutejs/plasma-new-hope/css') {
                    if (tag === 'css') {
                        // TODO: move to node@20
                        // return import.meta.resolve('@linaria/core/processors/css');
                        return require.resolve('@linaria/core/processors/css');
                    }

                    if (tag === 'styled') {
                        return require.resolve('@linaria/react/processors/styled');
                    }
                }

                return null;
            },
        }),
        nodeResolve({
            extensions: ['.tsx', '.ts'],
        }),
        importCssPlugin(),
        // TODO: #717 remove this plugin: it generates index.css but we don't need it
        styles({
            mode: "extract",
            modules: true,
        }),
        babel({ babelHelpers: 'bundled', extensions: ['.ts', '.tsx'], }),
    ],
};

function importCssPlugin() {
    const filter = createFilter(['**/*.css']);
    const styles = {};

    return {
        name: 'importCssPlugin',
        transform(code, id) {
            if (!filter(id)) {
                return;
            }

            if (styles[id] !== code && (styles[id] || code)) {
                styles[path.relative(inputDir, id)] = code;
            }

            return { code };
        },
        generateBundle(options, bundle) {
            const files = Object.keys(bundle);

            files.forEach((file) => {
                const root = bundle[file].facadeModuleId;
                const modules = this.getModuleInfo(root);

                // ADD IMPORT FOR CSS MODULES
                if (file.endsWith('.css.js')) {
                    const { code } = bundle[file];
                    const data = file.replace('.css.js', '.css.css');

                    const requireString =
                        options.format === 'cjs' ? `require('./${data}');\n` : `import './${data}';\n`;

                    this.emitFile({
                        type: 'asset',
                        fileName: file,
                        source: requireString + code,
                    });
                } else if (file.endsWith('.js')) {
                    // ADD IMPORT FOR LINARIA
                    // linaria
                    const cssFiles = modules.importedIds
                        .filter((a) => a.includes(inputDir))
                        .filter((a) => !a.endsWith('.module.css') && a.endsWith('.css'))
                        .map((a) => path.relative(inputDir, a));

                    if (!cssFiles.length) {
                        return;
                    }

                    const imports = [];

                    cssFiles.forEach((cssFile) => {
                        const data = path.relative(path.dirname(file), cssFile);

                        const importStatement =
                            options.format === 'cjs' ? `require('./${data}');` : `import './${data}';`;

                        imports.push(importStatement);

                        this.emitFile({
                            type: 'asset',
                            fileName: cssFile,
                            source: styles[cssFile],
                        });
                    });

                    if (imports.length) {
                        const { code } = bundle[file];

                        this.emitFile({
                            type: 'asset',
                            fileName: file,
                            source: `${imports.join('\n')}\n${code}`,
                        });
                    }
                }
            });
        },
    };
}
