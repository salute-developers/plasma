#!/usr/bin/env node
/**
 * Самопроверка перед push: три вопроса протокола «контракт с потребителем» и тесты.
 * Протокол описан в .agents/skills/review-consumer-contract/SKILL.md.
 *
 * Использование:
 *   npm run check                 быстрая часть: сканер и unit-тесты ядра (секунды)
 *   npm run check -- --types      плюс API-тесты типов (пересобирает вертикали, минуты)
 *   npm run check -- --visual     плюс Cypress изменённых компонентов на plasma-b2c (нужен Docker, минуты)
 *   npm run check -- --all        всё сразу
 *   npm run check -- --base <ref> с чем сравнивать, по умолчанию merge-base с origin/dev
 *
 * Код выхода 1, если упал запущенный шаг. Сработавший вопрос без теста — предупреждение.
 */
import { spawnSync } from 'node:child_process';
import path from 'node:path';

import { coreComponentOf, hasChangedTest, printScan, readArg, repoRoot, scan, shortTitle } from './scan.mjs';

const flags = new Set(process.argv.slice(2));
const withTypes = flags.has('--types') || flags.has('--all');
const withVisual = flags.has('--visual') || flags.has('--all');

const CORE_DIR = 'packages/plasma-new-hope';
const VISUAL_PACKAGE = 'plasma-b2c';

// eslint-disable-next-line no-control-regex
const stripAnsi = (text) => text.replace(/\x1b\[[0-9;]*m/g, '');
const unique = (list) => [...new Set(list.filter(Boolean))];

const run = (cmd, args, { cwd = repoRoot, env } = {}) => {
    const started = Date.now();
    const result = spawnSync(cmd, args, {
        cwd,
        env: { ...process.env, ...env },
        encoding: 'utf8',
        maxBuffer: 512 * 1024 * 1024,
    });

    return {
        ok: result.status === 0,
        output: stripAnsi(`${result.stdout ?? ''}${result.stderr ?? ''}`),
        seconds: Math.round((Date.now() - started) / 1000),
    };
};

const grepLines = (output, pattern, limit = 20) =>
    output
        .split('\n')
        .filter((line) => pattern.test(line))
        .slice(0, limit)
        .map((line) => line.trim());

const steps = [];
const todo = [];
const addStep = (name, status, details = []) => {
    steps.push({ name, status });
    console.log('');
    console.log(`## ${name}: ${status}`);
    details.forEach((line) => console.log(line));
};

// 1. Сканер.
const result = scan({ base: readArg('--base') });
const { files, questions } = result;
printScan(result);

const question = (id) => questions.find((item) => item.id === id);
const hitsOf = (id, kind) =>
    question(id)
        .groups.filter((group) => !kind || group.kind === kind)
        .flatMap(({ hits }) => hits);
const componentsOf = (id, kind) => unique(hitsOf(id, kind).map(({ component }) => component));

// 2. Unit-тесты ядра. Весь набор: он идёт секунды, а общий код ядра задевает почти все компоненты.
const UNIT_STEP = 'Unit-тесты ядра';
const coreChanged = files.some((file) => file.startsWith(`${CORE_DIR}/src/`));

if (coreChanged) {
    const vitest = () => run('npx', ['vitest', 'run'], { cwd: path.join(repoRoot, CORE_DIR) });

    let unit = vitest();
    // Первый запуск после установки зависимостей иногда падает на холодном старте Vite.
    if (!unit.ok && /Failed to fetch dynamically imported module/.test(unit.output)) {
        unit = vitest();
    }

    const summary = grepLines(unit.output, /^\s*(Test Files|Tests)\s/);

    if (unit.ok) {
        addStep(UNIT_STEP, `✅ за ${unit.seconds} с`, summary);
    } else {
        addStep(UNIT_STEP, `❌ за ${unit.seconds} с`, [
            ...grepLines(unit.output, /FAIL|AssertionError|Error:/),
            ...summary,
            'Полный вывод: npm run unit-tests:run -- <Компонент>',
        ]);
    }
} else {
    addStep(UNIT_STEP, 'не нужны: ядро не изменено');
}

// 3. API-тесты типов.
const typesChanged = question('q3').groups.length > 0;
const typesTriggered = typesChanged || files.some((file) => file.startsWith('utils/api-tests/'));

if (typesTriggered && withTypes) {
    const build = run('npx', [
        'lerna',
        'run',
        'prepare',
        '--scope',
        '@salutejs/sdds-api-tests',
        '--include-dependencies',
    ]);

    if (!build.ok) {
        addStep('API-тесты типов', `❌ сборка упала за ${build.seconds} с`, grepLines(build.output, /error|ERR!/i));
    } else {
        const types = run('npm', ['run', 'test', '--workspace=@salutejs/sdds-api-tests']);
        const lines = grepLines(types.output, /error TS|Итог|✅|❌|passed|failed/i);
        addStep('API-тесты типов', `${types.ok ? '✅' : '❌'} за ${build.seconds + types.seconds} с`, lines);
    }
} else if (typesTriggered) {
    todo.push(
        `${
            typesChanged ? 'Тронуты публичные типы' : 'Изменены API-тесты'
        }: запусти \`npm run check -- --types\` (пересобирает вертикали, несколько минут).`,
    );
}

// 4. Cypress изменённых компонентов на одной вертикали.
const styleComponents = unique([
    ...componentsOf('q2', 'style'),
    ...files
        .filter(
            (file) => file.startsWith(`${CORE_DIR}/src/components/`) && /\.styles\.tsx?$|\.component-test\./.test(file),
        )
        .map(coreComponentOf),
]);
// Cypress ищет spec-файлы по имени папки компонента, без пространства имён `_beta/`.
const cypressComponents = unique(styleComponents.map((component) => path.basename(component)));

if (styleComponents.length && withVisual) {
    const name = `Cypress на ${VISUAL_PACKAGE}: ${styleComponents.join(', ')}`;

    if (!run('docker', ['info']).ok) {
        addStep(name, '⚠️ не запущен: Docker недоступен');
    } else {
        const build = run('npx', [
            'lerna',
            'run',
            'prepare',
            '--scope',
            '@salutejs/plasma-new-hope',
            '--scope',
            `@salutejs/${VISUAL_PACKAGE}`,
        ]);

        if (!build.ok) {
            addStep(name, `❌ сборка упала за ${build.seconds} с`, [
                ...grepLines(build.output, /error TS|ERR!/),
                `Если вертикаль ни разу не собиралась: npx lerna run prepare --scope @salutejs/${VISUAL_PACKAGE} --include-dependencies`,
            ]);
        } else {
            const cypress = run('npm', ['run', 'cy:run'], {
                env: { PACKAGE_NAME: VISUAL_PACKAGE, COMPONENTS: cypressComponents.join(',') },
            });
            const lines = grepLines(cypress.output, /^\s*\d+\) |AssertionError|Tests:|Passing:|Failing:/);
            addStep(name, `${cypress.ok ? '✅' : '❌'} за ${build.seconds + cypress.seconds} с`, lines);
        }
    }
} else if (styleComponents.length) {
    todo.push(
        `Тронуты стили или Cypress-тесты (${styleComponents.join(
            ', ',
        )}): запусти \`npm run check -- --visual\` (Docker, несколько минут).`,
    );
}

// 5. Каждое «да» закрывается тестом: изменён ли тест компонента.
for (const id of ['q1', 'q2', 'q3']) {
    const { title, groups } = question(id);
    if (!groups.length) continue;

    const withoutTest = componentsOf(id).filter((component) => !hasChangedTest(files, component));
    if (withoutTest.length) {
        todo.push(
            `${shortTitle(title)}: у ${withoutTest.join(', ')} не изменён ни один тест. Нужен тест из этого вопроса.`,
        );
    }
    if (hitsOf(id).some(({ component }) => !component)) {
        todo.push(
            `${shortTitle(title)}: тронут общий код вне компонентов. Проверь компоненты, которые его используют.`,
        );
    }
}
if (question('rule').groups.length) {
    todo.push(
        'Правило: попутные правки должны быть отдельными коммитами fix или feat (места выше). Автор делит свои коммиты, ревьюер пишет об этом в отчёте.',
    );
}

// Итог.
const failed = steps.filter(({ status }) => status.startsWith('❌'));

console.log('');
console.log('## Итог');
steps.forEach(({ name, status }) => console.log(`- ${name}: ${status}`));
if (todo.length) {
    console.log('');
    console.log('Осталось сделать:');
    todo.forEach((line) => console.log(`- ${line}`));
} else if (!failed.length) {
    console.log('');
    console.log('Замечаний нет.');
}

process.exit(failed.length ? 1 : 0);
