#!/usr/bin/env node
/**
 * Находит в изменениях места-кандидаты для трёх вопросов протокола «контракт с потребителем»
 * и коммиты, которые нарушают правило о попутных правках.
 * Протокол описан в .agents/skills/review-consumer-contract/SKILL.md.
 *
 * Использование:
 *   node scripts/contract/scan.mjs [--base <ref>] [--head <ref>]
 *
 * --base  с чем сравнивать. По умолчанию merge-base HEAD и origin/dev.
 * --head  до какого коммита. Если не задан, берётся рабочее дерево:
 *         закоммиченные, незакоммиченные и новые неотслеживаемые файлы.
 *
 * Скрипт только ищет места. Применим ли вопрос, решает критерий из навыка; есть ли ошибка, решает тест.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const repoRoot = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();

const git = (...args) => execFileSync('git', args, { cwd: repoRoot, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });

// Классификация файлов.
const isPackageSource = (file) => /^packages\/[^/]+\/src\//.test(file);
const isTestFile = (file) => /(\.test\.|\.spec\.|\.component-test\.|\/tests\/|\/__tests__\/)/.test(file);
const isStoryOrDoc = (file) => /(\.stories\.|\.mdx$|\.md$|\/examples\/|\.template-doc\.)/.test(file);
const isRuntimeSource = (file) =>
    isPackageSource(file) && !isTestFile(file) && !isStoryOrDoc(file) && /\.(tsx?|css)$/.test(file);
const isStyleFile = (file) => /\.styles\.tsx?$|\.css$/.test(file);

// Имя компонента по пути. `_beta` и `_ai` — пространства имён: компонент лежит на уровень ниже (`_beta/TextField`).
const COMPONENT_PATH = /^packages\/[^/]+\/src\/components\/((?:_beta|_ai)\/[A-Z][^/]*|(?!(?:_beta|_ai)\/)[^/]+)\//;
const componentOf = (file) => file.match(COMPONENT_PATH)?.[1];
export const coreComponentOf = (file) => (file.startsWith('packages/plasma-new-hope/') ? componentOf(file) : undefined);

// Публичный тип — то, что экспортирует пакет. Служебные подкомпоненты и хуки компонента не в счёт.
const isPublicTypeLocation = (file) => !/\/src\/components\/.+\/(ui|hooks)\//.test(file);

const unique = (list) => [...new Set(list.filter(Boolean))];

// Добавленные строки: файл, номер строки в новой версии, текст.
const collectAddedLines = (range, includeUntracked) => {
    const diff = git('diff', '--no-color', '--no-ext-diff', '-U0', '--diff-filter=AMR', ...range, '--', 'packages');
    const lines = [];
    let file;
    let lineNo = 0;

    for (const raw of diff.split('\n')) {
        if (raw.startsWith('+++ ')) {
            file = raw.startsWith('+++ b/') ? raw.slice(6) : undefined;
            continue;
        }
        const hunk = raw.match(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/);
        if (hunk) {
            lineNo = Number(hunk[1]);
            continue;
        }
        if (file && raw.startsWith('+')) {
            lines.push({ file, line: lineNo, text: raw.slice(1) });
            lineNo += 1;
        }
    }

    if (includeUntracked) {
        const untracked = git('ls-files', '--others', '--exclude-standard', '--', 'packages')
            .split('\n')
            .filter(Boolean);
        for (const untrackedFile of untracked) {
            readFileSync(path.join(repoRoot, untrackedFile), 'utf8')
                .split('\n')
                .forEach((text, index) => lines.push({ file: untrackedFile, line: index + 1, text }));
        }
    }

    return lines;
};

const collectFiles = (range, includeUntracked) => {
    const files = git('diff', '--name-only', '--diff-filter=AMRD', ...range)
        .split('\n')
        .filter(Boolean);
    if (includeUntracked) {
        files.push(...git('ls-files', '--others', '--exclude-standard').split('\n').filter(Boolean));
    }
    return unique(files);
};

const collectCommits = (base, head) => {
    const log = git('log', '--format=%H%x09%s', `${base}..${head ?? 'HEAD'}`).trim();
    if (!log) return [];
    return log.split('\n').map((row) => {
        const [hash, subject] = row.split('\t');
        const files = git('show', '--name-only', '--format=', hash).split('\n').filter(Boolean);
        return { hash: hash.slice(0, 10), subject, files };
    });
};

/**
 * Возвращает { base, head, commits, files, questions }.
 * questions[i] = { id, title, groups: [{ kind?, label, hits: [{ text, component? }] }] }.
 * В groups остаются только группы с находками.
 */
export const scan = ({ base: baseRef, head } = {}) => {
    const base = git('rev-parse', baseRef ?? git('merge-base', head ?? 'HEAD', 'origin/dev').trim()).trim();
    const range = head ? [base, head] : [base];

    const addedLines = collectAddedLines(range, !head).filter(({ file }) => isRuntimeSource(file));
    const files = collectFiles(range, !head);
    const commits = collectCommits(base, head);

    const lineHit = ({ file, line, text }) => ({
        text: `${file}:${line}  ${text.trim().slice(0, 140)}`,
        component: coreComponentOf(file),
    });
    const tsLines = addedLines.filter(({ file }) => /\.tsx?$/.test(file));

    const questions = [];
    const addQuestion = (id, title, groups) =>
        questions.push({ id, title, groups: groups.filter(({ hits }) => hits.length) });

    addQuestion('q1', 'Вопрос 1. Массив зависимостей эффекта или хука', [
        {
            label: 'Изменён массив зависимостей',
            hits: tsLines
                .filter(
                    ({ text }) =>
                        /^\s*\}?\s*,\s*\[[^\]]*\]\s*,?\s*\)?\s*;?\s*$/.test(text) ||
                        /\buse[A-Z]\w*\([^)]*,\s*\[[^\]]*\]\s*\)/.test(text),
                )
                .map(lineHit),
        },
    ]);

    addQuestion('q2', 'Вопрос 2. Стиль или обработчик, который может стоять на обёртке разметки пользователя', [
        {
            kind: 'handler',
            label: 'Обработчик события или preventDefault/stopPropagation',
            hits: tsLines
                .filter(
                    ({ text }) =>
                        /\bon(Key(Down|Up|Press)|Click|MouseDown|MouseUp|PointerDown|Focus|Blur)\s*[=:]/.test(text) ||
                        /\b(preventDefault|stopPropagation)\s*\(/.test(text) ||
                        /addEventListener\(\s*['"](key\w+|click|mousedown|pointerdown|focus\w*)['"]/.test(text),
                )
                .map(lineHit),
        },
        {
            kind: 'style',
            label: 'Селектор, который достаёт до вложенной разметки',
            hits: addedLines
                .filter(({ file }) => isStyleFile(file))
                .filter(
                    ({ text }) =>
                        /(?<!>)\s\*\s*[{,]/.test(text) ||
                        /&\s*\*/.test(text) ||
                        /&\s+(div|span|svg|p|a|img|li|ul|button|input|label)\b/.test(text),
                )
                .map(lineHit),
        },
    ]);

    const apiTestChanged = (component) =>
        files.some((file) => file.startsWith(`utils/api-tests/src/components/${component}/`));
    const componentsWithChangedTypes = unique(
        files
            .filter((file) => isPackageSource(file) && isPublicTypeLocation(file) && /\.types\.tsx?$/.test(file))
            .map(componentOf),
    );
    addQuestion('q3', 'Вопрос 3. Публичный тип', [
        {
            label: 'Изменён файл типов компонента, а его API-тест не изменён',
            hits: componentsWithChangedTypes
                .filter((component) => !apiTestChanged(component))
                .map((component) => ({
                    text: `${component}: нет изменений в utils/api-tests/src/components/${component}/`,
                    component,
                })),
        },
        {
            label: 'Тип React записан вручную или изменён тип-обёртка компонента',
            hits: tsLines
                .filter(({ file }) => isPublicTypeLocation(file))
                .filter(({ text }) => /ReactElement\s*\|\s*null|\bJSX\.|React\.FC\b|:\s*FC<|ExoticComponent/.test(text))
                .filter(({ text }) => !/^\s*(\/\/|\*|\/\*)/.test(text))
                .map(lineHit),
        },
    ]);

    addQuestion('rule', 'Правило. Попутные правки и тип коммита', [
        {
            label: 'Коммит меняет несколько компонентов ядра',
            hits: commits
                .map(({ hash, subject, files: commitFiles }) => {
                    const components = unique(commitFiles.filter(isRuntimeSource).map(coreComponentOf));
                    return components.length > 1
                        ? { text: `${hash} ${subject}  → ${components.join(', ')}` }
                        : undefined;
                })
                .filter(Boolean),
        },
        {
            label: 'Коммит docs/chore/style/test/ci/build меняет код пакетов',
            hits: commits
                .filter(({ subject }) => /^(docs|chore|style|test|ci|build)(\(|:|!)/.test(subject))
                .map(({ hash, subject, files: commitFiles }) => {
                    const runtime = commitFiles.filter(isRuntimeSource);
                    return runtime.length ? { text: `${hash} ${subject}  → ${runtime.join(', ')}` } : undefined;
                })
                .filter(Boolean),
        },
    ]);

    return { base, head, commits, files, questions };
};

/** Изменён ли в диапазоне тест компонента ядра: unit, Cypress или API. */
export const hasChangedTest = (files, component) =>
    files.some(
        (file) =>
            (isTestFile(file) && file.includes(`/components/${component}/`)) ||
            file.startsWith(`utils/api-tests/src/components/${component}/`),
    );

export const shortTitle = (title) => title.split('.')[0];

export const printScan = ({ base, head, commits, files, questions }, { limit = 30 } = {}) => {
    const triggered = questions.filter(({ groups }) => groups.length);

    console.log(`# Сканирование: ${base.slice(0, 10)}..${head ? head.slice(0, 10) : 'рабочее дерево'}`);
    console.log(`Коммитов: ${commits.length}. Изменённых файлов: ${files.length}.`);
    console.log(
        triggered.length
            ? `Нужно разобрать: ${triggered.map(({ title }) => shortTitle(title)).join(', ')}.`
            : 'Ни один вопрос не сработал.',
    );

    for (const { title, groups } of questions) {
        console.log('');
        console.log(`## ${title}: ${groups.length ? 'проверь' : 'нет'}`);
        for (const { label, hits } of groups) {
            console.log(`${label}:`);
            hits.slice(0, limit).forEach(({ text }) => console.log(`- ${text}`));
            if (hits.length > limit) console.log(`- ... и ещё ${hits.length - limit}`);
        }
    }
};

export const readArg = (name) => {
    const index = process.argv.indexOf(name);
    return index === -1 ? undefined : process.argv[index + 1];
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    printScan(scan({ base: readArg('--base'), head: readArg('--head') }));
}
