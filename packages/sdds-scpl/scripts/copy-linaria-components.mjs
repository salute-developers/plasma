import fs from 'node:fs';
import path from 'node:path';

const sourceDir = 'src';
const cssDir = 'src-css';

// Keep the same component surface as Plasma Web's CSS build.
// Legacy Modal is implemented with styled-components and has no CSS counterpart.
function componentUsesCore(directory) {
    return fs.readdirSync(directory, { withFileTypes: true }).some((entry) => {
        const file = path.join(directory, entry.name);

        return entry.isDirectory()
            ? componentUsesCore(file)
            : /\.tsx?$/.test(entry.name) && fs.readFileSync(file, 'utf8').includes('plasma-new-hope');
    });
}

function rewrite(directory) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
        const file = path.join(directory, entry.name);

        if (entry.isDirectory()) {
            rewrite(file);
        } else if (/\.tsx?$/.test(entry.name)) {
            const source = fs.readFileSync(file, 'utf8');

            fs.writeFileSync(
                file,
                source.replaceAll('@salutejs/plasma-new-hope/styled-components', '@salutejs/plasma-new-hope/css'),
            );
        }
    }
}

const exports = fs
    .readFileSync(path.join(sourceDir, 'index.ts'), 'utf8')
    .split('\n')
    .filter((line) => {
        const match = line.match(/^export \* from '\.\/components\/([^']+)';$/);

        return match && match[1] !== 'Modal' && componentUsesCore(path.join(sourceDir, 'components', match[1]));
    });

exports.push("export * from './tokens';");

if (process.argv[2] === '--types') {
    const target = path.join('types', 'css');

    fs.mkdirSync(target, { recursive: true });
    fs.writeFileSync(path.join(target, 'index.d.ts'), `${exports.join('\n').replaceAll("from './", "from '../")}\n`);
} else {
    fs.rmSync(cssDir, { recursive: true, force: true });
    fs.mkdirSync(path.join(cssDir, 'components'), { recursive: true });

    for (const line of exports) {
        const relative = line.match(/from '\.\/([^']+)'/)[1];

        fs.cpSync(path.join(sourceDir, relative), path.join(cssDir, relative), {
            recursive: true,
            filter: (file) => !/\.(?:stories|component-test)\.tsx?$/.test(file),
        });
    }

    rewrite(cssDir);

    // Remove the empty legacy styled wrapper, as in Plasma Web's CSS build.
    const spinner = path.join(cssDir, 'components', 'Spinner', 'Spinner.tsx');
    const spinnerSource = fs.readFileSync(spinner, 'utf8');

    fs.writeFileSync(
        spinner,
        spinnerSource
            .replace("import styled from 'styled-components';\n", '')
            .replace('styled(SpinnerComponent)``', 'SpinnerComponent'),
    );
    fs.writeFileSync(path.join(cssDir, 'index.ts'), `${exports.join('\n')}\n`);
}
