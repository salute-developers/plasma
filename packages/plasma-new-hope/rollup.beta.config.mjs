import { readFileSync } from 'node:fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { nodeResolve } from '@rollup/plugin-node-resolve';
import { babel } from '@rollup/plugin-babel';
import styles from '@ironkinoko/rollup-plugin-styles';

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);
const sourceDir = path.resolve(dirname, 'src');
const betaSourceDir = path.join(sourceDir, 'components/_beta');
const reactDOMClientModule = 'utils/loadReactDOMClient';
const reactDOMClientShim = `${reactDOMClientModule}.cjs`;
const extractedCssModules = new Map();

export default {
    input: {
        index: path.join(betaSourceDir, 'index.ts'),
    },
    treeshake: {
        propertyReadSideEffects: false,
    },
    output: [
        {
            preserveModules: true,
            preserveModulesRoot: sourceDir,
            dir: 'dist/beta/es',
            format: 'es',
            freeze: false,
            esModule: true,
            sourcemap: false,
            exports: 'named',
        },
        {
            preserveModules: true,
            preserveModulesRoot: sourceDir,
            dir: 'dist/beta/cjs',
            format: 'cjs',
            freeze: false,
            esModule: true,
            sourcemap: false,
            exports: 'named',
            interop: 'auto',
        },
    ],
    external: (id) => {
        // sdds-icons has ESM-only exports; bundle used icons to keep beta's CJS entry point working.
        if (id.startsWith('@salutejs/sdds-icons/')) {
            return false;
        }

        if (id.startsWith('regenerator-runtime') || id === 'tslib') {
            return false;
        }
        return !id.startsWith('.') && !path.isAbsolute(id);
    },
    plugins: [
        nodeResolve({
            extensions: ['.tsx', '.ts'],
        }),
        styles({
            mode: 'extract',
            modules: true,
            onExtract({ name, css }) {
                if (name.endsWith('.module.css.css')) {
                    extractedCssModules.set(name, css);
                }

                return false;
            },
        }),
        emitCssModulesPlugin(),
        {
            name: 'emit-react-dom-client-shim',
            resolveId(source, importer) {
                if (
                    importer &&
                    source.startsWith('.') &&
                    path.resolve(path.dirname(importer), source) === path.join(sourceDir, reactDOMClientModule)
                ) {
                    return { id: `${source}.cjs`, external: true };
                }
                return null;
            },
            generateBundle() {
                // Сохраняем необязательный require в CommonJS для сборщика приложения.
                this.emitFile({
                    type: 'asset',
                    fileName: reactDOMClientShim,
                    source: readFileSync(path.join(sourceDir, reactDOMClientShim)),
                });
            },
        },
        babel({
            babelHelpers: 'bundled',
            extensions: ['.ts', '.tsx'],
        }),
    ],
};

function emitCssModulesPlugin() {
    return {
        name: 'emitCssModulesPlugin',
        generateBundle: {
            order: 'post',
            handler(options, bundle) {
                Object.values(bundle).forEach((file) => {
                    if (file.type !== 'chunk' || !file.fileName.endsWith('.module.css.js')) {
                        return;
                    }

                    const extractedName = file.fileName.replace(/\.js$/, '.css');
                    const css = extractedCssModules.get(extractedName);

                    if (css === undefined) {
                        this.error(`Processed CSS Module was not found for ${file.fileName}`);
                    }

                    const cssFileName = file.fileName.replace(/\.module\.css\.js$/, '.css');
                    const relativeCssPath = `./${path.posix.relative(path.posix.dirname(file.fileName), cssFileName)}`;
                    const importCss =
                        options.format === 'cjs'
                            ? `require('${relativeCssPath}');\n`
                            : `import '${relativeCssPath}';\n`;

                    file.code = importCss + file.code;

                    this.emitFile({
                        type: 'asset',
                        fileName: cssFileName,
                        source: css,
                    });
                });
            },
        },
    };
}
