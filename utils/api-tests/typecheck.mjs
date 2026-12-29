/* Проверка типов сгенерированных тестов на нескольких версиях @types/react.
 * Базовая версия — devDependency @types/react, с ней собираются пакеты; проверяется через tsconfig.typecheck.json.
 * Дополнительные версии — devDependencies-алиасы `types-react-<метка>`: "types-react-18.3": "npm:@types/react@18.3.33".
 * Для каждой из них в tests/ генерируется tsconfig, где paths направляет все импорты `react`
 * (в тестах и в декларациях типов пакетов) на эту версию.
 * После проверки скрипт убеждается, что в программу попала ровно одна копия типов React и это нужная версия.
 * Запуск: node typecheck.mjs [метка...], например `node typecheck.mjs 18.3`. Без аргументов проверяются все версии. */

import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';

const BASE_TYPES = '@types/react';
const ALIAS_PREFIX = 'types-react-';
const BASE_TSCONFIG = 'tsconfig.typecheck.json';
const OUT_DIR = 'tests';
const MAX_OLD_SPACE_SIZE = 8192;

const dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

function findPackageDir(name) {
    for (let dir = dirname; ; dir = path.dirname(dir)) {
        const candidate = path.join(dir, 'node_modules', name);

        if (fs.existsSync(path.join(candidate, 'package.json'))) {
            return fs.realpathSync(candidate);
        }

        if (dir === path.dirname(dir)) {
            throw new Error(`Пакет ${name} не установлен. Установите зависимости из корня репозитория.`);
        }
    }
}

function getTargets() {
    const { devDependencies } = JSON.parse(fs.readFileSync(path.join(dirname, 'package.json'), 'utf8'));
    const aliases = Object.keys(devDependencies).filter((name) => name.startsWith(ALIAS_PREFIX));

    return [
        { label: 'base', packageName: BASE_TYPES },
        ...aliases.map((name) => ({ label: name.slice(ALIAS_PREFIX.length), packageName: name })),
    ].map((target) => {
        const packageDir = findPackageDir(target.packageName);
        const { version } = JSON.parse(fs.readFileSync(path.join(packageDir, 'package.json'), 'utf8'));

        return { ...target, packageDir, version };
    });
}

function writeTsconfig({ label, packageName, packageDir }) {
    if (packageName === BASE_TYPES) {
        return BASE_TSCONFIG;
    }

    const configDir = path.join(dirname, OUT_DIR);
    const typesPath = path.relative(configDir, packageDir);
    const configPath = path.join(OUT_DIR, `tsconfig.react-${label}.json`);
    const config = {
        extends: path.relative(configDir, path.join(dirname, BASE_TSCONFIG)),
        compilerOptions: {
            paths: {
                react: [typesPath],
                'react/*': [`${typesPath}/*`],
            },
        },
    };

    fs.mkdirSync(configDir, { recursive: true });
    fs.writeFileSync(path.join(dirname, configPath), `${JSON.stringify(config, null, 4)}\n`);

    return configPath;
}

// Корневые декларации всех установленных копий @types/react, включая алиасы.
const REACT_TYPES_ENTRY = new RegExp(`/node_modules/(@types/react|${ALIAS_PREFIX}[^/]+)/index\\.d\\.ts$`);

function run(target) {
    const configPath = writeTsconfig(target);
    const result = spawnSync(
        process.execPath,
        [
            `--max-old-space-size=${MAX_OLD_SPACE_SIZE}`,
            require.resolve('typescript/lib/tsc.js'),
            '--noEmit',
            '--listFiles',
            '-p',
            configPath,
        ],
        { cwd: dirname, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 },
    );

    if (result.error) {
        throw result.error;
    }

    const lines = result.stdout.split('\n');
    // --listFiles печатает абсолютные пути файлов программы, остальное — диагностика tsc.
    const isFile = (line) => path.isAbsolute(line) && /\.[cm]?tsx?$/.test(line);
    const files = lines.filter(isFile);
    const output = lines
        .filter((line) => !isFile(line))
        .join('\n')
        .trim();
    const reactTypes = [
        ...new Set(files.filter((file) => REACT_TYPES_ENTRY.test(file)).map((file) => fs.realpathSync(file))),
    ];
    const expectedReactTypes = path.join(target.packageDir, 'index.d.ts');
    const problems = [];

    if (output) {
        console.log(output);
    }

    if (result.stderr.trim()) {
        console.error(result.stderr.trim());
    }

    if (result.status !== 0) {
        problems.push(`tsc завершился с кодом ${result.status}`);
    }

    if (reactTypes.length !== 1 || reactTypes[0] !== expectedReactTypes) {
        problems.push(
            `ожидалась одна копия типов React (${path.relative(dirname, expectedReactTypes)}), загружены: ${
                reactTypes.map((file) => path.relative(dirname, file)).join(', ') || 'нет'
            }`,
        );
    }

    return problems;
}

(() => {
    const labels = process.argv.slice(2);
    const allTargets = getTargets();
    const unknown = labels.filter((label) => !allTargets.some((target) => target.label === label));

    if (unknown.length > 0) {
        console.error(
            `Неизвестные версии: ${unknown.join(', ')}. Доступные: ${allTargets.map(({ label }) => label).join(', ')}.`,
        );
        process.exit(1);
    }

    const targets = labels.length > 0 ? allTargets.filter(({ label }) => labels.includes(label)) : allTargets;
    const results = targets.map((target) => {
        console.log(`\n▶ @types/react ${target.version} (${target.label})`);
        const startedAt = Date.now();
        const problems = run(target);
        const seconds = Math.round((Date.now() - startedAt) / 1000);

        problems.forEach((problem) => console.error(`  ✖ ${problem}`));

        return { ...target, problems, seconds };
    });

    console.log('\nИтог проверки типов:');
    results.forEach(({ label, version, problems, seconds }) => {
        console.log(`  ${problems.length === 0 ? '✔' : '✖'} @types/react ${version} (${label}), ${seconds} с`);
    });

    if (results.some(({ problems }) => problems.length > 0)) {
        process.exit(1);
    }
})();
