import React from 'react';
import { mount, getComponent, getDescribeFN, hasComponent, getBaseVisualTests } from '@salutejs/plasma-cy-utils';
// @ts-ignore
import { IconPlasma } from 'override/_Icon';
import type { ButtonProps } from 'src/components/Button';

import type { DropdownProps } from './Dropdown.types';

const componentExists = hasComponent('Dropdown');
const describeFn = getDescribeFN('Dropdown');
const TriggerButton = getComponent<ButtonProps>('Button');

const matrixItems: NonNullable<DropdownProps['items']> = [
    { value: 'a', label: 'Пункт A' },
    { value: 'b', label: 'Пункт B' },
    { value: 'c', label: 'Пункт C' },
];

const edgeItems: NonNullable<DropdownProps['items']> = [
    { value: 'first', label: 'Первый пункт', className: 'dropdown-item-is-active' },
    { value: 'middle', label: 'Средний пункт' },
    { value: 'last', label: 'Последний пункт', className: 'dropdown-item-is-active' },
];

const matrixComponentProps = {
    items: matrixItems,
    alwaysOpened: true,
    closeOnOverlayClick: false,
};

getBaseVisualTests({
    component: 'Dropdown',
    componentProps: matrixComponentProps,
    configPropsForMatrix: ['size'],
    children: <TriggerButton text="Список стран" />,
});

const items = [
    {
        value: 'north_america',
        label: 'Северная Америка',
        contentLeft: <IconPlasma color="inherit" />,
        contentRight: <IconPlasma color="inherit" />,
        className: 'test-classname',
        'data-name': 'test-data-name',
    },
    {
        value: 'south_america',
        label: 'Южная Америка',
        items: [
            {
                value: 'brazil',
                label: 'Бразилия',
                items: [
                    {
                        value: 'rio_de_janeiro',
                        label: 'Рио-де-Жанейро',
                    },
                    {
                        value: 'sao_paulo',
                        label: 'Сан-Паулу',
                    },
                ],
            },
            {
                value: 'argentina',
                label: 'Аргентина',
                items: [
                    {
                        value: 'buenos_aires',
                        label: 'Буэнос-Айрес',
                    },
                    {
                        value: 'cordoba',
                        label: 'Кордова',
                    },
                ],
            },
            {
                value: 'colombia',
                label: 'Колумбия',
                items: [
                    {
                        value: 'bogota',
                        label: 'Богота',
                    },
                    {
                        value: 'medellin',
                        label: 'Медельин',
                    },
                ],
            },
        ],
    },
    {
        value: 'europe',
        label: 'Европа',
        items: [
            {
                value: 'france',
                label: 'Франция',
                items: [
                    {
                        value: 'paris',
                        label: 'Париж',
                    },
                    {
                        value: 'lyon',
                        label: 'Лион',
                    },
                ],
            },
            {
                value: 'germany',
                label: 'Германия',
                items: [
                    {
                        value: 'berlin',
                        label: 'Берлин',
                    },
                    {
                        value: 'munich',
                        label: 'Мюнхен',
                    },
                ],
            },
            {
                value: 'italy',
                label: 'Италия',
                items: [
                    {
                        value: 'rome',
                        label: 'Рим',
                    },
                    {
                        value: 'milan',
                        label: 'Милан',
                    },
                ],
            },
            {
                value: 'spain',
                label: 'Испания',
                items: [
                    {
                        value: 'madrid',
                        label: 'Мадрид',
                    },
                    {
                        value: 'barcelona',
                        label: 'Барселона',
                    },
                ],
            },
            {
                value: 'united_kingdom',
                label: 'Великобритания',
                items: [
                    {
                        value: 'london',
                        label: 'Лондон',
                    },
                    {
                        value: 'manchester',
                        label: 'Манчестер',
                    },
                ],
            },
        ],
    },
    {
        value: 'asia',
        label: 'Азия',
        items: [
            {
                value: 'china',
                label: 'Китай',
                items: [
                    {
                        value: 'beijing',
                        label: 'Пекин',
                    },
                    {
                        value: 'shanghai',
                        label: 'Шанхай',
                    },
                ],
            },
            {
                value: 'japan',
                label: 'Япония',
                items: [
                    {
                        value: 'tokyo',
                        label: 'Токио',
                    },
                    {
                        value: 'osaka',
                        label: 'Осака',
                    },
                ],
            },
            {
                value: 'india',
                label: 'Индия',
                items: [
                    {
                        value: 'delhi',
                        label: 'Дели',
                    },
                    {
                        value: 'mumbai',
                        label: 'Мумбаи',
                    },
                ],
            },
            {
                value: 'south_korea',
                label: 'Южная Корея',
                items: [
                    {
                        value: 'seoul',
                        label: 'Сеул',
                    },
                    {
                        value: 'busan',
                        label: 'Пусан',
                    },
                ],
            },
            {
                value: 'thailand',
                label: 'Таиланд',
                items: [
                    {
                        value: 'bangkok',
                        label: 'Бангкок',
                    },
                    {
                        value: 'phuket',
                        label: 'Пхукет',
                    },
                ],
            },
        ],
    },
    {
        value: 'africa',
        label: 'Африка',
        disabled: true,
    },
] as DropdownProps['items'];

const itemsWithBeforeList = [
    {
        value: 'south_america',
        label: 'Южная Америка',
        beforeList: 'Content before list',
        items: [
            {
                value: 'brazil',
                label: 'Бразилия',
            },
            {
                value: 'argentina',
                label: 'Аргентина',
            },
            {
                value: 'colombia',
                label: 'Колумбия',
            },
        ],
    },
] as DropdownProps['items'];

const itemsWithPlacement = [
    {
        value: 'europe',
        label: 'Европа',
        placement: 'bottom',
        items: [
            {
                value: 'france',
                label: 'Франция',
                placement: 'right',
                items: [
                    {
                        value: 'paris',
                        label: 'Париж',
                        placement: 'top',
                        items: [
                            {
                                value: 'antoni',
                                label: 'Антони',
                                placement: 'left',
                                items: [
                                    {
                                        value: 'bojole',
                                        label: 'Божоле',
                                    },
                                    {
                                        value: 'Cambona',
                                        label: 'Камбона',
                                    },
                                ],
                            },
                            {
                                value: 'banyo',
                                label: 'Баньё',
                            },
                            {
                                value: 'pontuaz',
                                label: 'Понтуаз',
                            },
                        ],
                    },
                    {
                        value: 'lyon',
                        label: 'Лион',
                    },
                ],
            },
            {
                value: 'germany',
                label: 'Германия',
                items: [
                    {
                        value: 'berlin',
                        label: 'Берлин',
                    },
                    {
                        value: 'munich',
                        label: 'Мюнхен',
                    },
                ],
            },
        ],
    },
] as DropdownProps['items'];

const itemsWithHidden = [
    {
        value: 'visible_root',
        label: 'Видимый пункт',
    },
    {
        value: 'hidden_root',
        label: 'Скрытый пункт',
        hidden: true,
    },
    {
        value: 'visible_parent',
        label: 'Видимый родитель',
        items: [
            {
                value: 'hidden_child',
                label: 'Скрытый дочерний пункт',
                hidden: true,
            },
            {
                value: 'visible_child',
                label: 'Видимый дочерний пункт',
            },
        ],
    },
] as DropdownProps['items'];

describeFn('Dropdown', () => {
    const Dropdown = componentExists ? getComponent<DropdownProps>('Dropdown') : () => null;
    const Button = getComponent<ButtonProps>('Button');

    it('prop: variant, trigger', () => {
        cy.viewport(800, 700);

        mount(
            <>
                <Dropdown items={items} variant="normal" trigger="click" closeOnOverlayClick={false}>
                    <Button id="normal" text="normal, click" />
                </Dropdown>

                <div style={{ height: '500px' }} />

                <Dropdown items={items} variant="tight" trigger="hover" closeOnOverlayClick={false}>
                    <Button id="tight" text="tight, hover" />
                </Dropdown>
            </>,
        );

        cy.get('#normal').click();
        cy.get('[id$="south_america"]').first().click();
        cy.get('[id$="argentina"]').first().click();

        cy.get('#tight').last().trigger('mouseenter');
        cy.get('[id$="south_america"]').last().trigger('mouseenter');
        cy.get('[id$="argentina"]').last().trigger('mouseenter');

        cy.matchImageSnapshot();
    });

    // TODO(unit-tests): reports the index and original item on hover without selecting it
    it('prop: onHover', () => {
        mount(
            <Dropdown
                items={items}
                onHover={(index) => {
                    expect(index).to.eq(0);
                }}
            >
                <Button text="Список стран" />
            </Dropdown>,
        );

        cy.get('button').click();
        cy.get('[id$="north_america"]').trigger('mouseover');
    });

    // TODO(unit-tests): selects the clicked item and reports opening and closing the menu
    it('prop: onItemSelect', () => {
        mount(
            <Dropdown
                items={items}
                onItemSelect={(item, event) => {
                    expect(item).to.eq(items[0]);
                    expect(event.type).to.eq('click');
                }}
            >
                <Button text="Список стран" />
            </Dropdown>,
        );

        cy.get('button').click();
        cy.get('[id$="north_america"]').click();
    });

    it('prop: placement', () => {
        cy.viewport(500, 700);

        mount(
            <>
                <Dropdown placement="bottom" items={items} closeOnOverlayClick={false}>
                    <Button id="bottom" text="placement: bottom" />
                </Dropdown>

                <div style={{ height: '550px' }} />

                <Dropdown placement="top" items={items} closeOnOverlayClick={false}>
                    <Button id="top" text="placement: top" />
                </Dropdown>
            </>,
        );

        cy.get('#top').click();
        cy.get('#bottom').click();
        cy.matchImageSnapshot();
    });

    it('prop: flip=false', () => {
        cy.viewport(400, 360);

        const flipItems = [
            { value: 'one', label: 'Пункт 1' },
            { value: 'two', label: 'Пункт 2' },
            { value: 'three', label: 'Пункт 3' },
            { value: 'four', label: 'Пункт 4' },
        ];

        mount(
            <div style={{ width: '300px', paddingTop: '100px' }}>
                <Dropdown items={flipItems} flip={false} placement="top" closeOnOverlayClick={false}>
                    <Button id="flip-false" text="flip false" />
                </Dropdown>
            </div>,
        );

        cy.get('#flip-false').click();
        cy.contains('Пункт 4').should(($item) => {
            expect($item[0].getBoundingClientRect().top).to.be.greaterThan(0);
        });
        cy.contains('Пункт 1').should(($item) => {
            expect($item[0].getBoundingClientRect().bottom).to.be.lessThan(0);
        });
        cy.matchImageSnapshot();
    });

    it('prop: placement, alwaysOpened', () => {
        cy.viewport(500, 700);

        mount(
            <>
                <Dropdown placement="right" items={items} closeOnOverlayClick={false} alwaysOpened>
                    <Button text="placement: right" />
                </Dropdown>

                <div style={{ height: '450px' }} />
                <div style={{ marginLeft: '300px' }}>
                    <Dropdown placement="left" items={items} closeOnOverlayClick={false} alwaysOpened>
                        <Button text="placement: left" />
                    </Dropdown>
                </div>
            </>,
        );

        cy.matchImageSnapshot();
    });

    it('prop: placement alignment', () => {
        cy.viewport(1280, 2300);

        const placementItems = [{ value: 'item', label: 'Item' }];

        mount(
            <div
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '30px',
                }}
            >
                <div style={{ width: '200px', padding: '60px 60px 0 60px', boxSizing: 'content-box' }}>
                    <Dropdown
                        placement="top-start"
                        alwaysOpened
                        items={placementItems}
                        listWidth="150px"
                        closeOnOverlayClick={false}
                    >
                        <Button text="Top-start" style={{ width: '200px' }} />
                    </Dropdown>
                </div>

                <div style={{ width: '200px', padding: '60px 60px 0 60px', boxSizing: 'content-box' }}>
                    <Dropdown
                        placement="top-center"
                        alwaysOpened
                        items={placementItems}
                        listWidth="150px"
                        closeOnOverlayClick={false}
                    >
                        <Button text="Top-center" style={{ width: '200px' }} />
                    </Dropdown>
                </div>

                <div style={{ width: '200px', padding: '60px 60px 0 60px', boxSizing: 'content-box' }}>
                    <Dropdown
                        placement="top-end"
                        alwaysOpened
                        items={placementItems}
                        listWidth="150px"
                        closeOnOverlayClick={false}
                    >
                        <Button text="Top-end" style={{ width: '200px' }} />
                    </Dropdown>
                </div>

                <div style={{ width: '200px', padding: '20px 300px 20px 0', boxSizing: 'content-box' }}>
                    <Dropdown placement="right-start" alwaysOpened items={placementItems} closeOnOverlayClick={false}>
                        <Button text="Right-start" style={{ width: '200px' }} />
                    </Dropdown>
                </div>

                <div style={{ width: '200px', padding: '20px 300px 20px 0', boxSizing: 'content-box' }}>
                    <Dropdown placement="right-center" alwaysOpened items={placementItems} closeOnOverlayClick={false}>
                        <Button text="Right-center" style={{ width: '200px' }} />
                    </Dropdown>
                </div>

                <div style={{ width: '200px', padding: '20px 300px 20px 0', boxSizing: 'content-box' }}>
                    <Dropdown placement="right-end" alwaysOpened items={placementItems} closeOnOverlayClick={false}>
                        <Button text="Right-end" style={{ width: '200px' }} />
                    </Dropdown>
                </div>

                <div style={{ width: '200px', padding: '0 60px 60px 60px', boxSizing: 'content-box' }}>
                    <Dropdown
                        placement="bottom-start"
                        alwaysOpened
                        items={placementItems}
                        listWidth="150px"
                        closeOnOverlayClick={false}
                    >
                        <Button text="Bottom-start" style={{ width: '200px' }} />
                    </Dropdown>
                </div>

                <div style={{ width: '200px', padding: '0 60px 60px 60px', boxSizing: 'content-box' }}>
                    <Dropdown
                        placement="bottom-center"
                        alwaysOpened
                        items={placementItems}
                        listWidth="150px"
                        closeOnOverlayClick={false}
                    >
                        <Button text="Bottom-center" style={{ width: '200px' }} />
                    </Dropdown>
                </div>

                <div style={{ width: '200px', padding: '0 60px 60px 60px', boxSizing: 'content-box' }}>
                    <Dropdown
                        placement="bottom-end"
                        alwaysOpened
                        items={placementItems}
                        listWidth="150px"
                        closeOnOverlayClick={false}
                    >
                        <Button text="Bottom-end" style={{ width: '200px' }} />
                    </Dropdown>
                </div>

                <div style={{ width: '200px', padding: '20px 0 20px 300px', boxSizing: 'content-box' }}>
                    <Dropdown placement="left-start" alwaysOpened items={placementItems} closeOnOverlayClick={false}>
                        <Button text="Left-start" style={{ width: '200px' }} />
                    </Dropdown>
                </div>

                <div style={{ width: '200px', padding: '20px 0 20px 300px', boxSizing: 'content-box' }}>
                    <Dropdown placement="left-center" alwaysOpened items={placementItems} closeOnOverlayClick={false}>
                        <Button text="Left-center" style={{ width: '200px' }} />
                    </Dropdown>
                </div>

                <div style={{ width: '200px', padding: '20px 0 20px 300px', boxSizing: 'content-box' }}>
                    <Dropdown placement="left-end" alwaysOpened items={placementItems} closeOnOverlayClick={false}>
                        <Button text="Left-end" style={{ width: '200px' }} />
                    </Dropdown>
                </div>
            </div>,
        );

        cy.matchImageSnapshot(Cypress.browser.family === 'webkit' ? { capture: 'fullPage' } : {});
    });

    it('prop: nested dropdown placement', () => {
        cy.viewport(1280, 599);

        mount(
            <>
                <div style={{ height: '400px' }} />
                <Dropdown placement="right" items={itemsWithPlacement} closeOnOverlayClick={false}>
                    <Button text="Список стран" />
                </Dropdown>
            </>,
        );

        cy.get('button').click();
        cy.get('[id$="europe"]').click();
        cy.get('[id$="france"]').click();
        cy.get('[id$="paris"]').click();
        cy.get('[id$="antoni"]').click();

        cy.matchImageSnapshot();
    });

    it('prop: offset', () => {
        cy.viewport(1000, 500);

        mount(
            <Dropdown items={items} offset={[20, 20]}>
                <Button text="Список стран" />
            </Dropdown>,
        );

        cy.get('button').click();
        cy.get('[id$="south_america"]').click();
        cy.get('[id$="argentina"]').click();

        cy.matchImageSnapshot();
    });

    it('prop: listWidth', () => {
        cy.viewport(1000, 500);

        mount(
            <Dropdown items={items} listWidth="300px">
                <Button text="Список стран" />
            </Dropdown>,
        );

        cy.get('button').click();
        cy.get('[id$="south_america"]').click();
        cy.get('[id$="argentina"]').click();

        cy.matchImageSnapshot();
    });

    it('prop: closeOnSelect', () => {
        mount(
            <Dropdown items={items} closeOnSelect={false}>
                <Button text="Список стран" />
            </Dropdown>,
        );

        cy.get('button').click();
        cy.get('[id$="north_america"]').click();
        cy.get('[id$="north_america"]').should('be.visible');
    });

    it('prop: closeOnOverlayClick', () => {
        mount(
            <>
                <span id="outer">outer text</span>

                <Dropdown items={items} closeOnOverlayClick={false}>
                    <Button text="Список стран" />
                </Dropdown>
            </>,
        );

        cy.get('button').click();
        cy.get('#outer').click();
        cy.get('[id$="north_america"]').should('be.visible');
    });

    it('prop: onToggle', () => {
        mount(
            <Dropdown
                items={items}
                onToggle={(isOpen, event) => {
                    expect(isOpen).to.be.oneOf([true, false]);
                    expect(event?.type).to.eq('click');
                }}
            >
                <Button text="Список стран" />
            </Dropdown>,
        );

        cy.get('button').click();
        cy.get('button').click();
    });

    it('prop: item data-attrs', () => {
        cy.viewport(400, 100);

        mount(
            <div style={{ width: '300px' }}>
                <Dropdown id="#single" items={items}>
                    <Button text="Список стран" />
                </Dropdown>
            </div>,
        );

        cy.get('button').click();
        cy.get('[id$="tree_level_1"]').should('be.visible');

        cy.get('[id$="north_america"]').should('have.class', 'test-classname');
        cy.get('[id$="north_america"]').should('have.attr', 'data-name', 'test-data-name');
    });

    it('prop: zIndex', () => {
        mount(
            <Dropdown items={items} zIndex={10000}>
                <Button text="Список стран" />
            </Dropdown>,
        );

        cy.get('button').click();

        cy.get('[data-floating-ui-portal] > div').should('have.css', 'z-index', '10000');
    });

    it('prop: beforeList in items', () => {
        cy.viewport(400, 400);

        mount(
            <div style={{ width: '300px' }}>
                <Dropdown items={itemsWithBeforeList}>
                    <Button text="Список стран" />
                </Dropdown>
            </div>,
        );

        cy.get('button').click();
        cy.get('[id$="south_america"]').click();

        cy.matchImageSnapshot();
    });

    it('prop: beforeList', () => {
        cy.viewport(400, 400);

        mount(
            <div style={{ width: '300px' }}>
                <Dropdown items={items} beforeList="Content before list">
                    <Button text="Список стран" />
                </Dropdown>
            </div>,
        );

        cy.get('button').click();

        cy.matchImageSnapshot();
    });

    it('prop: afterList', () => {
        cy.viewport(400, 400);

        mount(
            <div style={{ width: '300px' }}>
                <Dropdown items={items} afterList="Content after list">
                    <Button text="Список стран" />
                </Dropdown>
            </div>,
        );

        cy.get('button').click();

        cy.matchImageSnapshot();
    });

    it('beforeList and afterList on scroll', () => {
        cy.viewport(400, 400);

        mount(
            <div style={{ width: '300px' }}>
                <Dropdown
                    items={items}
                    listMaxHeight="150px"
                    beforeList="Content before list"
                    afterList="Content after list"
                >
                    <Button text="Список стран" />
                </Dropdown>
            </div>,
        );

        cy.get('button').click();
        cy.get('[id$="tree_level_1"]').scrollTo(0, 50);

        cy.matchImageSnapshot();
    });

    it('prop: items.hidden', () => {
        mount(
            <Dropdown items={itemsWithHidden}>
                <Button text="Список стран" />
            </Dropdown>,
        );

        cy.get('button').click();
        cy.get('[id$="visible_root"]').should('be.visible');
        cy.get('[id$="hidden_root"]').should('not.exist');
        cy.get('[id$="visible_parent"]').click();
        cy.get('[id$="hidden_child"]').should('not.exist');
        cy.get('[id$="visible_child"]').should('be.visible');

        cy.get('button').focus();
        cy.pressKey('Escape');
        cy.pressKey('ArrowDown');
        cy.get('[id$="visible_root"]').should('have.class', 'dropdown-item-is-focused');
        cy.pressKey('ArrowDown');
        cy.get('[id$="visible_parent"]').should('have.class', 'dropdown-item-is-focused');
        cy.pressKey('ArrowDown');
        cy.get('[id$="visible_parent"]').should('have.class', 'dropdown-item-is-focused');
    });

    it('behavior: onToggle', () => {
        cy.viewport(400, 300);

        const onToggle = cy.stub().as('onToggle');

        mount(
            <div style={{ width: '300px' }}>
                <Dropdown items={items} onToggle={onToggle}>
                    <Button text="Список стран" />
                </Dropdown>
            </div>,
        );

        cy.get('button').click();
        cy.get('[id$="tree_level_1"]').should('be.visible');
        cy.get('@onToggle').should('have.been.calledOnce');
        cy.get('@onToggle').should('have.been.calledWith', true);

        cy.get('button').click();
        cy.get('[id$="tree_level_1"]').should('not.exist');
        cy.get('@onToggle').should('have.been.calledTwice');
        cy.get('@onToggle').should('have.been.calledWith', false);

        cy.get('button').click();
        cy.get('[id$="tree_level_1"]').should('be.visible');
        cy.get('@onToggle').should('have.been.calledThrice');
        cy.get('@onToggle').should('have.been.calledWith', true);

        cy.get('body').click();
        cy.get('[id$="tree_level_1"]').should('not.exist');
        cy.get('@onToggle').its('callCount').should('equal', 4);
        cy.get('@onToggle').should('have.been.calledWith', false);

        cy.get('button').focus();
        cy.get('[id$="tree_level_1"]').should('not.exist');
        cy.get('@onToggle').its('callCount').should('equal', 4);

        cy.pressKey('ArrowDown');
        cy.get('[id$="tree_level_1"]').should('be.visible');
        cy.get('@onToggle').its('callCount').should('equal', 5);
        cy.get('@onToggle').should('have.been.calledWith', true);

        cy.pressKey('ArrowLeft');
        cy.get('[id$="tree_level_1"]').should('not.exist');
        cy.get('@onToggle').its('callCount').should('equal', 6);
        cy.get('@onToggle').should('have.been.calledWith', false);

        cy.pressKey('ArrowLeft');
        cy.get('@onToggle').its('callCount').should('equal', 6);
        cy.pressKey('ArrowDown');
        cy.get('@onToggle').its('callCount').should('equal', 7);
        cy.get('@onToggle').should('have.been.calledWith', true);
        cy.pressKey('Escape');
        cy.get('@onToggle').its('callCount').should('equal', 8);
        cy.get('@onToggle').should('have.been.calledWith', false);
        cy.pressKey('Escape');
        cy.get('@onToggle').its('callCount').should('equal', 8);
        cy.get('@onToggle').should('have.been.calledWith', false);

        cy.pressKey('Enter');
        cy.get('[id$="tree_level_1"]').should('be.visible');
        cy.get('@onToggle').its('callCount').should('equal', 9);
        cy.get('@onToggle').should('have.been.calledWith', true);

        cy.pressKey('Escape');
        cy.get('[id$="tree_level_1"]').should('not.exist');
        cy.get('@onToggle').its('callCount').should('equal', 10);
        cy.get('@onToggle').should('have.been.calledWith', false);
    });

    it('behavior: nesting lists within scroll', { scrollBehavior: false }, () => {
        cy.viewport(1000, 300);

        const scrollItems = [
            {
                value: 'north_america',
                label: 'Северная Америка',
                className: 'test-classname',
            },
            {
                value: 'south_america',
                label: 'Южная Америка',
                listMaxHeight: '100px',
                items: [
                    {
                        value: 'brazil',
                        label: 'Бразилия',
                        listMaxHeight: '100px',
                        items: [
                            {
                                value: 'rio_de_janeiro',
                                label: 'Рио-де-Жанейро',
                            },
                            {
                                value: 'sao_paulo',
                                label: 'Сан-Паулу',
                            },
                        ],
                    },
                    {
                        value: 'argentina',
                        label: 'Аргентина',
                    },
                    {
                        value: 'colombia',
                        label: 'Колумбия',
                    },
                ],
            },
            {
                value: 'europe',
                label: 'Европа',
            },
            {
                value: 'asia',
                label: 'Азия',
            },
            {
                value: 'africa',
                label: 'Африка',
                disabled: true,
            },
        ] as DropdownProps['items'];

        const Component = () => (
            <div style={{ width: '300px' }}>
                <Dropdown items={scrollItems} listMaxHeight="150px">
                    <Button text="Список стран" />
                </Dropdown>
            </div>
        );

        mount(<Component />);

        cy.get('button').click();
        cy.contains('div', 'Южная Америка').click();
        cy.contains('div', 'Бразилия').click();

        cy.matchImageSnapshot();
    });

    it('keyboard interactions', () => {
        cy.viewport(1000, 500);

        mount(
            <Dropdown
                items={items}
                onItemSelect={(item, event) => {
                    expect(item).to.eq(items[0]);
                    expect(event.type).to.eq('keydown');
                }}
            >
                <Button text="Список стран" />
            </Dropdown>,
        );

        cy.get('body').click();
        cy.get('button').focus();

        // Arrow Down
        cy.pressKey('ArrowDown');
        cy.get('[id$="tree_level_1"]').should('be.visible');
        cy.get('[id$="north_america"]').should('have.class', 'dropdown-item-is-focused');
        cy.get('button').should('have.focus');
        cy.pressKey('ArrowDown')
            .pressKey('ArrowDown')
            .pressKey('ArrowDown')
            .pressKey('ArrowDown')
            .pressKey('ArrowDown')
            .pressKey('ArrowDown')
            .pressKey('ArrowDown');
        cy.get('[id$="africa"]').should('have.class', 'dropdown-item-is-focused');
        cy.pressKey('Escape');

        // Arrow Up
        cy.pressKey('ArrowUp');
        cy.get('[id$="north_america"]').should('have.class', 'dropdown-item-is-focused');
        cy.pressKey('ArrowUp');
        cy.get('[id$="north_america"]').should('have.class', 'dropdown-item-is-focused');
        cy.pressKey('Escape');

        // Arrows Right and Left
        cy.pressKey('ArrowDown').pressKey('ArrowDown').pressKey('ArrowRight');
        cy.get('[id$="south_america"]').should('have.class', 'dropdown-item-is-focused');
        cy.get('[id$="south_america"]').should('have.class', 'dropdown-item-is-active');
        cy.get('button').should('have.focus');
        cy.pressKey('ArrowRight');
        cy.get('[id$="south_america"]').should('not.have.class', 'dropdown-item-is-focused');
        cy.get('[id$="brazil"]').should('have.class', 'dropdown-item-is-focused');
        cy.get('[id$="south_america"]').should('have.class', 'dropdown-item-is-active');
        cy.pressKey('ArrowLeft').pressKey('ArrowLeft');
        cy.get('[id$="south_america"]').should('have.class', 'dropdown-item-is-focused');
        cy.get('[id$="south_america"]').should('not.have.class', 'dropdown-item-is-active');
        cy.pressKey('ArrowDown')
            .pressKey('ArrowDown')
            .pressKey('ArrowRight')
            .pressKey('ArrowRight')
            .pressKey('ArrowRight')
            .pressKey('ArrowRight');
        cy.get('[id$="beijing"]').should('have.class', 'dropdown-item-is-focused');
        cy.get('[id$="asia"]').should('have.class', 'dropdown-item-is-active');
        cy.get('[id$="china"]').should('have.class', 'dropdown-item-is-active');
        cy.get('button').should('have.focus');
        cy.pressKey('ArrowLeft')
            .pressKey('ArrowLeft')
            .pressKey('ArrowLeft')
            .pressKey('ArrowLeft')
            .pressKey('ArrowLeft');
        cy.get('[id$="tree_level_1"]').should('not.exist');
        cy.get('[id$="tree_level_2"]').should('not.exist');
        cy.get('[id$="tree_level_3"]').should('not.exist');
        cy.get('button').should('have.focus');
        cy.pressKey('ArrowDown').pressKey('ArrowDown').pressKey('ArrowRight');
        cy.pressKey('PageDown');
        cy.get('[id$="africa"]').should('have.class', 'dropdown-item-is-focused');
        cy.get('[id$="south_america"]').should('not.have.class', 'dropdown-item-is-active');
        cy.get('[id$="tree_level_2"]').should('not.exist');
        cy.pressKey('Escape');
        cy.get('button').should('have.focus');
        cy.pressKey('ArrowDown').pressKey('ArrowDown').pressKey('ArrowRight');
        cy.pressKey('PageUp');
        cy.get('[id$="north_america"]').should('have.class', 'dropdown-item-is-focused');
        cy.get('[id$="south_america"]').should('not.have.class', 'dropdown-item-is-active');
        cy.get('[id$="tree_level_2"]').should('not.exist');
        cy.pressKey('Escape');
        cy.get('button').should('have.focus');
        cy.pressKey('ArrowDown').pressKey('ArrowDown').pressKey('ArrowRight');
        cy.pressKey('Home');
        cy.get('[id$="north_america"]').should('have.class', 'dropdown-item-is-focused');
        cy.get('[id$="south_america"]').should('not.have.class', 'dropdown-item-is-active');
        cy.get('[id$="tree_level_2"]').should('not.exist');
        cy.pressKey('Escape');
        cy.get('button').should('have.focus');
        cy.pressKey('ArrowDown').pressKey('ArrowDown').pressKey('ArrowRight');
        cy.pressKey('End');
        cy.get('[id$="africa"]').should('have.class', 'dropdown-item-is-focused');
        cy.get('[id$="south_america"]').should('not.have.class', 'dropdown-item-is-active');
        cy.get('[id$="tree_level_2"]').should('not.exist');
        cy.pressKey('Escape');
        cy.get('button').should('have.focus');

        // Escape
        cy.pressKey('ArrowDown').pressKey('ArrowDown').pressKey('ArrowRight').pressKey('ArrowRight');
        cy.pressKey('Escape');
        cy.get('[id$="tree_level_1"]').should('not.exist');
        cy.get('[id$="tree_level_2"]').should('not.exist');
        cy.get('[id$="tree_level_3"]').should('not.exist');
        cy.get('button').should('have.focus');

        // Home
        cy.pressKey('Home');
        cy.get('[id$="tree_level_1"]').should('be.visible');
        cy.get('button').should('have.focus');
        cy.get('[id$="north_america"]').should('have.class', 'dropdown-item-is-focused');
        cy.pressKey('Escape');

        // End
        cy.pressKey('End');
        cy.get('[id$="tree_level_1"]').should('be.visible');
        cy.get('button').should('have.focus');
        cy.get('[id$="africa"]').should('have.class', 'dropdown-item-is-focused');
        cy.pressKey('Escape');

        // Page Down
        cy.pressKey('PageDown');
        cy.get('[id$="tree_level_1"]').should('not.exist');
        cy.get('button').should('have.focus');
        cy.pressKey('ArrowDown');
        cy.pressKey('PageDown');
        cy.get('button').should('have.focus');
        cy.get('[id$="africa"]').should('have.class', 'dropdown-item-is-focused');
        cy.pressKey('Escape');

        // Page Up
        cy.pressKey('PageUp');
        cy.get('[id$="tree_level_1"]').should('not.exist');
        cy.get('button').should('have.focus');
        cy.pressKey('ArrowDown');
        cy.pressKey('ArrowDown');
        cy.pressKey('PageUp');
        cy.get('button').should('have.focus');
        cy.get('[id$="north_america"]').should('have.class', 'dropdown-item-is-focused');
        cy.pressKey('Escape');

        // Space
        cy.pressKey('ArrowDown')
            .pressKey('ArrowDown')
            .pressKey('Space')
            .pressKey('ArrowLeft')
            .pressKey('ArrowLeft')
            .pressKey('ArrowUp')
            .pressKey('Space');
        cy.get('[id$="tree_level_1"]').should('not.exist');
        cy.get('button').should('have.focus');

        // Enter
        cy.pressKey('Enter')
            .pressKey('ArrowDown')
            .pressKey('Enter')
            .pressKey('ArrowLeft')
            .pressKey('ArrowLeft')
            .pressKey('ArrowUp')
            .pressKey('Enter');
        cy.get('[id$="tree_level_1"]').should('not.exist');
        cy.get('button').should('have.focus');

        // Tab
        cy.pressKey('ArrowDown').pressKey('Tab');
        cy.get('[id$="tree_level_1"]').should('not.exist');
        // cy.get('button').should('not.have.focus');
    });

    it('behavior: edge items hover background', () => {
        mount(
            <Dropdown items={edgeItems} alwaysOpened closeOnOverlayClick={false}>
                <Button text="Открыть" />
            </Dropdown>,
        );

        cy.matchImageSnapshot();
    });
});
