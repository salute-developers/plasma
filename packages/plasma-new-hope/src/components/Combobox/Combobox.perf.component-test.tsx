import React from 'react';
import { mount, getComponent, getDescribeFN, hasComponent } from '@salutejs/plasma-cy-utils';

import type { ComboboxProps } from './Combobox.types';

/**
 * Замеры виртуализации дерева: один родитель с 10 000 листьев.
 * Проверка — количество строк в DOM; время действий не проверяется, а пишется в отчёт
 * cypress/results/combobox-tree-virtual-perf.<package>.json, чтобы сравнивать версии кода.
 */

const LEAVES_COUNT = 10000;
// Видимая область вмещает около десятка строк, остальное — запас виртуализатора.
const MAX_MOUNTED_ROWS = 100;

const items = [
    {
        value: 'parent',
        label: 'Родитель',
        items: Array.from({ length: LEAVES_COUNT }, (_, index) => ({
            value: `leaf-${index}`,
            label: `Лист ${index}`,
        })),
    },
    { value: 'sibling', label: 'Сосед' },
];

type Measurement = { case: string; ms: number; rows: number };

const measurements: Measurement[] = [];

const componentExists = hasComponent('Combobox');
const describeFn = getDescribeFN('Combobox');

const mountedRows = (doc: Document) => doc.querySelectorAll('[role="treeitem"]').length;

const row = (doc: Document, label: string) =>
    Array.from(doc.querySelectorAll<HTMLElement>('[role="treeitem"]')).find(
        (element) => element.textContent === label,
    ) as HTMLElement;

// Время от действия до отрисованного кадра: синхронный рендер React + style/layout/paint браузера.
const measure = (name: string, action: (win: Cypress.AUTWindow) => void) => {
    cy.window().then(
        (win) =>
            new Cypress.Promise<void>((resolve) => {
                const start = win.performance.now();

                action(win);

                win.requestAnimationFrame(() => {
                    win.setTimeout(() => {
                        const ms = Math.round(win.performance.now() - start);
                        const rows = mountedRows(win.document);

                        measurements.push({ case: name, ms, rows });
                        Cypress.log({ name: 'perf', message: `${name}: ${ms} мс, строк в DOM: ${rows}` });
                        resolve();
                    }, 0);
                });
            }),
    );
};

const pressKey = (code: string) => (win: Cypress.AUTWindow) => {
    const input = win.document.querySelector('input') as HTMLInputElement;

    input.dispatchEvent(new win.KeyboardEvent('keydown', { key: code, code, bubbles: true, cancelable: true }));
};

const typeText = (text: string) => (win: Cypress.AUTWindow) => {
    const input = win.document.querySelector('input') as HTMLInputElement;
    const valueSetter = Object.getOwnPropertyDescriptor(win.HTMLInputElement.prototype, 'value')?.set;

    valueSetter?.call(input, text);
    input.dispatchEvent(new win.Event('input', { bubbles: true }));
};

const assertVirtualized = () => {
    cy.get('[role="treeitem"]').should(($rows) => {
        expect($rows.length, 'строк в DOM').to.be.greaterThan(2).and.lessThan(MAX_MOUNTED_ROWS);
    });
};

describeFn('Combobox treeView virtual performance', () => {
    const Combobox = componentExists ? getComponent<ComboboxProps>('Combobox') : () => null;

    const mountTree = (props: Partial<ComboboxProps> = {}) => {
        cy.viewport(600, 500);

        mount(
            <div style={{ width: '400px' }}>
                {/* eslint-disable-next-line @typescript-eslint/ban-ts-comment */}
                {/* @ts-ignore */}
                <Combobox items={items} treeView virtual listMaxHeight="300px" label="Label" {...props} />
            </div>,
        );

        cy.get('input').click();
        cy.contains('[role="treeitem"]', 'Родитель').should('be.visible');
    };

    beforeEach(() => {
        // При монтировании тысяч строк браузер сообщает о незавершённом цикле ResizeObserver.
        // Это не ошибка приложения, но без обработчика тест оборвётся раньше, чем снимет замеры.
        cy.on('uncaught:exception', (error) => !error.message.includes('ResizeObserver loop'));
    });

    after(() => {
        cy.writeFile(`cypress/results/combobox-tree-virtual-perf.${Cypress.env('package')}.json`, measurements);
    });

    it('expand and collapse node', () => {
        mountTree();

        measure('раскрытие узла', (win) => row(win.document, 'Родитель').click());
        cy.contains('[role="treeitem"]', 'Лист 0').should('be.visible');
        // Статический алиас: без него Cypress перезапросит количество строк уже после сворачивания.
        cy.get('[role="treeitem"]').its('length').as('rowsAfterExpand', { type: 'static' });

        measure('сворачивание узла', (win) => row(win.document, 'Родитель').click());
        cy.contains('[role="treeitem"]', 'Лист 0').should('not.exist');
        cy.contains('[role="treeitem"]', 'Сосед').should('be.visible');

        // Проверка в конце, чтобы сворачивание замерялось и на версии без виртуализации уровней.
        cy.get('@rowsAfterExpand').should('be.lessThan', MAX_MOUNTED_ROWS);
    });

    it('search expands node', () => {
        mountTree();

        measure('поиск, совпали все листья', typeText('Лист'));
        cy.contains('[role="treeitem"]', 'Лист 0').should('be.visible');
        assertVirtualized();
    });

    it('keyboard navigation inside expanded node', () => {
        mountTree();

        measure('клавиатура: раскрытие узла', (win) => {
            pressKey('ArrowDown')(win);
            pressKey('ArrowRight')(win);
        });
        cy.contains('[role="treeitem"]', 'Лист 0').should('be.visible');

        measure('клавиатура: шаг вниз', pressKey('ArrowDown'));
        measure('клавиатура: ещё шаг вниз', pressKey('ArrowDown'));
        assertVirtualized();
    });

    it('select leaf in multiple mode', () => {
        mountTree({ multiple: true } as Partial<ComboboxProps>);

        cy.contains('[role="treeitem"]', 'Родитель').click();
        cy.contains('[role="treeitem"]', 'Лист 3').should('be.visible');

        measure('multiple: выбор листа', (win) => row(win.document, 'Лист 3').click());
        cy.contains('[role="treeitem"]', 'Лист 3').find('input[type="checkbox"]').should('be.checked');
        assertVirtualized();
    });
});
