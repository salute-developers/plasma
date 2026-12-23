import { relative, sep } from 'path';
import chalk from 'chalk';
import { DefaultReporter } from 'vitest/node';
import type { SerializedError, TestModule, TestRunEndReason } from 'vitest/node';

type Counts = {
    tests: number;
    passed: number;
    failed: number;
    skipped: number;
    todo: number;
    pending: number;
};

type FileResult = {
    component: string;
    state: ReturnType<TestModule['state']>;
    counts: Counts;
    duration: number;
};

const emptyCounts = (): Counts => ({ tests: 0, passed: 0, failed: 0, skipped: 0, todo: 0, pending: 0 });

const sumCounts = (files: FileResult[]) =>
    files.reduce((total, { counts }) => {
        for (const key of Object.keys(total) as Array<keyof Counts>) {
            total[key] += counts[key];
        }

        return total;
    }, emptyCounts());

const getComponent = (path: string) => {
    const match = path.match(/^src\/components\/(?:(_[^/]+)\/)?([^/]+)\//);

    if (!match) {
        return 'Other';
    }

    const [, namespace, component] = match;

    return namespace ? `${component} (${namespace.slice(1)})` : component;
};

const formatDuration = (duration: number) =>
    duration < 1000 ? `${Math.round(duration)}ms` : `${(duration / 1000).toFixed(2)}s`;

const symbols = { passed: '✓', failed: '×', skipped: '↓', pending: '…', queued: '…' };

const stateOrder = { failed: 0, pending: 1, queued: 1, skipped: 2, passed: 3 };

const getGroupState = (files: FileResult[]): FileResult['state'] => {
    if (files.some(({ state }) => state === 'failed')) return 'failed';
    if (files.some(({ state }) => state === 'pending' || state === 'queued')) return 'pending';
    if (
        files.every(
            ({ state, counts }) =>
                state === 'skipped' || (counts.tests > 0 && counts.skipped + counts.todo === counts.tests),
        )
    ) {
        return 'skipped';
    }

    return 'passed';
};

const stateColor = (state: FileResult['state']) => {
    if (state === 'failed') return chalk.red;
    if (state === 'passed') return chalk.green;

    return chalk.yellow;
};

/** Groups Node and browser test files by component, preserving Vitest's error reports and final summary. */
export default class ComponentReporter extends DefaultReporter {
    protected printTestModule(module: TestModule): void {
        if (module.state() === 'failed') super.printTestModule(module);
    }

    onTestRunEnd(
        modules: ReadonlyArray<TestModule>,
        unhandledErrors: ReadonlyArray<SerializedError>,
        reason: TestRunEndReason,
    ): void {
        if (modules.length) {
            this.printComponents(modules);
        }

        super.onTestRunEnd(modules, unhandledErrors, reason);
    }

    private printComponents(modules: ReadonlyArray<TestModule>): void {
        const files = modules.map(
            (module): FileResult => {
                const counts = emptyCounts();

                for (const test of module.children.allTests()) {
                    counts.tests += 1;
                    const { state } = test.result();
                    const outcome = state === 'skipped' && test.options.mode === 'todo' ? 'todo' : state;
                    counts[outcome] += 1;
                }

                return {
                    component: getComponent(relative(this.ctx.config.root, module.moduleId).split(sep).join('/')),
                    state: module.state(),
                    counts,
                    duration: module.diagnostic().duration,
                };
            },
        );
        const groups = new Map<string, FileResult[]>();

        for (const file of files) {
            const group = groups.get(file.component) ?? [];
            group.push(file);
            groups.set(file.component, group);
        }

        const hasTodo = files.some(({ counts }) => counts.todo > 0);
        const hasPending = files.some(({ counts }) => counts.pending > 0);
        const headers = ['Component', 'Files', 'Tests', 'Passed', 'Failed', 'Skipped'];
        if (hasTodo) headers.push('Todo');
        if (hasPending) headers.push('Pending');
        headers.push('Test time');

        const cells = (name: string, group: FileResult[]) => {
            const counts = sumCounts(group);

            return [
                name,
                String(group.length),
                String(counts.tests),
                String(counts.passed),
                String(counts.failed),
                String(counts.skipped),
                ...(hasTodo ? [String(counts.todo)] : []),
                ...(hasPending ? [String(counts.pending)] : []),
                formatDuration(group.reduce((sum, file) => sum + file.duration, 0)),
            ];
        };
        const rows: Array<{ cells: string[]; state: FileResult['state'] }> = [];

        for (const [component, group] of groups) {
            const state = getGroupState(group);
            rows.push({ cells: cells(`${symbols[state]} ${component}`, group), state });
        }

        rows.sort((a, b) => stateOrder[a.state] - stateOrder[b.state] || a.cells[0].localeCompare(b.cells[0], 'en'));
        const total = cells(`Total (${groups.size} ${groups.size === 1 ? 'group' : 'groups'})`, files);
        const widths = headers.map((header, index) =>
            Math.max(header.length, total[index].length, ...rows.map((row) => row.cells[index].length)),
        );
        const formatRow = (values: string[], state?: FileResult['state']) =>
            values
                .map((value, index) => {
                    const padded = index === 0 ? value.padEnd(widths[index]) : value.padStart(widths[index]);
                    if (index === 0 && state) return stateColor(state)(padded);
                    if (index === 4 && Number(value) > 0) return chalk.red(padded);
                    if (['Skipped', 'Todo', 'Pending'].includes(headers[index]) && Number(value) > 0) {
                        return chalk.yellow(padded);
                    }

                    return padded;
                })
                .join('  ')
                .trimEnd();
        const separator = chalk.dim(
            '─'.repeat(widths.reduce((sum, width) => sum + width, 0) + 2 * (widths.length - 1)),
        );

        this.log();
        this.log(chalk.bold('Unit tests by component'));
        this.log(separator);
        this.log(chalk.bold(formatRow(headers)));
        this.log(separator);

        for (const row of rows) {
            this.log(formatRow(row.cells, row.state));
        }

        this.log(separator);
        this.log(chalk.bold(formatRow(total)));
        this.log();
    }
}
