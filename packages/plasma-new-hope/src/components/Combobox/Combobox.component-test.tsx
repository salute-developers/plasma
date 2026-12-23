import React, { useState, useRef } from 'react';
import {
    mount,
    getComponent,
    getDescribeFN,
    hasComponent,
    getBaseVisualTests,
    skipForPackages,
} from '@salutejs/plasma-cy-utils';
import { Controller, useForm } from 'react-hook-form';

import type { ComboboxProps } from './Combobox.types';

const items = [
    {
        value: 'north_america',
        label: 'Северная Америка',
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
];

const flatItems = [
    { value: 'rio_de_janeiro', label: 'Рио-де-Жанейро' },
    { value: 'sao_paulo', label: 'Сан-Паулу' },
    { value: 'buenos_aires', label: 'Буэнос-Айрес' },
    { value: 'cordoba', label: 'Кордова' },
    { value: 'bogota', label: 'Богота' },
    { value: 'medellin', label: 'Медельин' },
    { value: 'paris', label: 'Париж' },
    { value: 'lyon', label: 'Лион' },
    { value: 'berlin', label: 'Берлин' },
    { value: 'munich', label: 'Мюнхен' },
    { value: 'rome', label: 'Рим' },
    { value: 'milan', label: 'Милан' },
    { value: 'madrid', label: 'Мадрид' },
    { value: 'barcelona', label: 'Барселона' },
    { value: 'london', label: 'Лондон' },
    { value: 'manchester', label: 'Манчестер' },
    { value: 'beijing', label: 'Пекин' },
    { value: 'shanghai', label: 'Шанхай' },
    { value: 'tokyo', label: 'Токио' },
    { value: 'osaka', label: 'Осака' },
    { value: 'delhi', label: 'Дели' },
    { value: 'mumbai', label: 'Мумбаи' },
    { value: 'seoul', label: 'Сеул' },
    { value: 'busan', label: 'Пусан' },
    { value: 'bangkok', label: 'Бангкок' },
    { value: 'phuket', label: 'Пхукет' },
];

const componentExists = hasComponent('Combobox');
const describeFn = getDescribeFN('Combobox');
const itSkipCs = skipForPackages(['sdds-cs']);
const longHintText = 'Текст подсказки Текст подсказкиТекст подсказки Текст подсказки';
const openMultipleCombobox = () => {
    cy.get('#combobox').click();
    cy.contains('div', 'Северная Америка').click();
    cy.matchImageSnapshot();
};

getBaseVisualTests({
    component: 'Combobox',
    componentProps: {
        items,
        label: 'Label',
        placeholder: 'Placeholder',
    },
    configPropsForMatrix: ['view', 'size'],
});

getBaseVisualTests({
    component: 'Combobox',
    componentProps: {
        items,
        id: 'combobox',
        label: 'Label',
        placeholder: 'Placeholder',
        multiple: true,
    },
    configPropsForMatrix: ['chipView'],
    propsForName: ['multiple'],
    actionBeforeSnapshot: openMultipleCombobox,
});

describeFn('Combobox', () => {
    const Combobox = componentExists ? getComponent<ComboboxProps>('Combobox') : () => null;

    it('sortItems', () => {
        const options = [
            { value: 'a', label: 'Alpha' },
            { value: 'b', label: 'Beta' },
            { value: 'c', label: 'Gamma' },
        ];
        const Demo = () => {
            const [value, setValue] = useState<string[]>([]);

            return (
                <Combobox
                    id="combobox"
                    items={options}
                    multiple
                    value={value}
                    onChange={setValue}
                    sortItems={(a, b) => Number(value.includes(b.value)) - Number(value.includes(a.value))}
                />
            );
        };

        mount(<Demo />);

        cy.get('#combobox').click();
        cy.get('[role="treeitem"]').should(($items) => {
            expect($items.toArray().map((item) => item.textContent)).to.deep.equal(['Alpha', 'Beta', 'Gamma']);
        });

        cy.contains('[role="treeitem"]', 'Beta').click();
        cy.get('[role="treeitem"]').should(($items) => {
            expect($items.toArray().map((item) => item.textContent)).to.deep.equal(['Beta', 'Alpha', 'Gamma']);
        });

        cy.contains('[role="treeitem"]', 'Gamma').click();
        cy.get('[role="treeitem"]').should(($items) => {
            expect($items.toArray().map((item) => item.textContent)).to.deep.equal(['Beta', 'Gamma', 'Alpha']);
        });
    });

    it('multiple: stays within grid and flex containers', () => {
        const overflowItems = [
            { value: 'north_america', label: 'Северная Америка' },
            { value: 'rio_de_janeiro', label: 'Рио-де-Жанейро' },
            { value: 'sao_paulo', label: 'Сан-Паулу' },
            { value: 'buenos_aires', label: 'Буэнос-Айрес' },
            { value: 'paris', label: 'Париж' },
            { value: 'london', label: 'Лондон' },
        ];
        const value = overflowItems.map((item) => item.value);

        const assertNoOverflow = (selector: string) => {
            cy.get(selector).should(($container) => {
                expect($container[0].scrollWidth).to.be.lte($container[0].clientWidth);
            });
        };

        mount(
            <div id="grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', width: 320, gap: 8 }}>
                <Combobox multiple items={overflowItems} value={value} />
                <div>neighbor</div>
            </div>,
        );
        assertNoOverflow('#grid');

        mount(
            <div id="flex" style={{ display: 'flex', width: 320, gap: 8 }}>
                <div style={{ flex: 1 }}>
                    <Combobox multiple items={overflowItems} value={value} />
                </div>
                <div style={{ flex: 1 }}>neighbor</div>
            </div>,
        );
        assertNoOverflow('#flex');
    });

    const ComboboxGroup = (props: any) => {
        const [singleValue, setSingleValue] = useState('paris');
        const [valueMultiple, setValueMultiple] = useState<Array<string>>(['london', 'madrid']);

        return (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 2fr', gap: '30px' }}>
                <Combobox items={items} label="Label" placeholder="Placeholder" helperText="Helper text" {...props} />

                <Combobox
                    multiple
                    items={items}
                    label="Label"
                    placeholder="Placeholder"
                    helperText="Helper text"
                    {...props}
                />

                <Combobox
                    items={items}
                    value={singleValue}
                    onChange={setSingleValue}
                    label="Label"
                    placeholder="Placeholder"
                    helperText="Helper text"
                    {...props}
                />

                <Combobox
                    multiple
                    items={items}
                    value={valueMultiple}
                    onChange={setValueMultiple}
                    label="Label"
                    placeholder="Placeholder"
                    helperText="Helper text"
                    {...props}
                />

                <Combobox
                    labelPlacement="inner"
                    items={items}
                    label="Label"
                    placeholder="Placeholder"
                    helperText="Helper text"
                    {...props}
                />

                <Combobox
                    labelPlacement="inner"
                    multiple
                    items={items}
                    label="Label"
                    placeholder="Placeholder"
                    helperText="Helper text"
                    {...props}
                />

                <Combobox
                    labelPlacement="inner"
                    items={items}
                    value={singleValue}
                    onChange={setSingleValue}
                    label="Label"
                    placeholder="Placeholder"
                    helperText="Helper text"
                    {...props}
                />

                <Combobox
                    labelPlacement="inner"
                    multiple
                    items={items}
                    value={valueMultiple}
                    onChange={setValueMultiple}
                    label="Label"
                    placeholder="Placeholder"
                    helperText="Helper text"
                    {...props}
                />
            </div>
        );
    };

    it('disabled', () => {
        cy.viewport(1280, 874);

        mount(<ComboboxGroup disabled />);

        cy.matchImageSnapshot();
    });

    it('readOnly', () => {
        cy.viewport(1280, 874);

        mount(<ComboboxGroup readOnly />);

        cy.matchImageSnapshot();
    });

    // TODO(unit-tests): keeps the selection intact when keyboard input targets a read-only control
    it('readOnly: does not handle keyboard navigation or remove chips', () => {
        const onChange = cy.stub().as('onChange');

        mount(
            <Combobox
                id="read-only"
                multiple
                readOnly
                defaultValue={['north_america']}
                items={items}
                onChange={onChange}
            />,
        );

        cy.get('#read-only').click();
        cy.pressKey('ArrowDown');
        cy.get('[id$="tree_level_1"]').should('not.exist');
        cy.pressKey('Enter');
        cy.get('[id$="tree_level_1"]').should('not.exist');

        cy.get('.has-chips button').click().focus().pressKey('Backspace');
        cy.get('.has-chips button').should('have.length', 1);
        cy.get('@onChange').should('not.have.been.called');
    });

    it('variant', () => {
        cy.viewport(1280, 732);

        mount(
            <>
                <Combobox variant="tight" items={items} label="Label" placeholder="Placeholder" alwaysOpened />
            </>,
        );

        cy.matchImageSnapshot();
    });

    it('placement', () => {
        cy.viewport(1280, 1570);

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
                    <Combobox
                        placement="top"
                        alwaysOpened
                        items={placementItems}
                        label="Label"
                        placeholder="Top"
                        listWidth="150px"
                    />
                </div>

                <div style={{ width: '200px', padding: '60px 60px 0 60px', boxSizing: 'content-box' }}>
                    <Combobox
                        placement="top-start"
                        alwaysOpened
                        items={placementItems}
                        label="Label"
                        placeholder="Top-start"
                        listWidth="150px"
                    />
                </div>

                <div style={{ width: '200px', padding: '60px 60px 0 60px', boxSizing: 'content-box' }}>
                    <Combobox
                        placement="top-end"
                        alwaysOpened
                        items={placementItems}
                        label="Label"
                        placeholder="Top-end"
                        listWidth="150px"
                    />
                </div>

                <div style={{ width: '200px', padding: '20px 300px 20px 0', boxSizing: 'content-box' }}>
                    <Combobox placement="right" alwaysOpened items={placementItems} label="Label" placeholder="Right" />
                </div>

                <div style={{ width: '200px', padding: '20px 300px 20px 0', boxSizing: 'content-box' }}>
                    <Combobox
                        placement="right-start"
                        alwaysOpened
                        items={placementItems}
                        label="Label"
                        placeholder="Right-start"
                    />
                </div>

                <div style={{ width: '200px', padding: '20px 300px 20px 0', boxSizing: 'content-box' }}>
                    <Combobox
                        placement="right-end"
                        alwaysOpened
                        items={placementItems}
                        label="Label"
                        placeholder="Right-end"
                    />
                </div>

                <div style={{ width: '200px', padding: '0 60px 60px 60px', boxSizing: 'content-box' }}>
                    <Combobox
                        placement="bottom"
                        alwaysOpened
                        items={placementItems}
                        label="Label"
                        placeholder="Bottom"
                        listWidth="150px"
                    />
                </div>

                <div style={{ width: '200px', padding: '0 60px 60px 60px', boxSizing: 'content-box' }}>
                    <Combobox
                        placement="bottom-start"
                        alwaysOpened
                        items={placementItems}
                        label="Label"
                        placeholder="Bottom-start"
                        listWidth="150px"
                    />
                </div>

                <div style={{ width: '200px', padding: '0 60px 60px 60px', boxSizing: 'content-box' }}>
                    <Combobox
                        placement="bottom-end"
                        alwaysOpened
                        items={placementItems}
                        label="Label"
                        placeholder="Bottom-end"
                        listWidth="150px"
                    />
                </div>

                <div style={{ width: '200px', padding: '20px 0 20px 300px', boxSizing: 'content-box' }}>
                    <Combobox placement="left" alwaysOpened items={placementItems} label="Label" placeholder="Left" />
                </div>

                <div style={{ width: '200px', padding: '20px 0 20px 300px', boxSizing: 'content-box' }}>
                    <Combobox
                        placement="left-start"
                        alwaysOpened
                        items={placementItems}
                        label="Label"
                        placeholder="Left-start"
                    />
                </div>

                <div style={{ width: '200px', padding: '20px 0 20px 300px', boxSizing: 'content-box' }}>
                    <Combobox
                        placement="left-end"
                        alwaysOpened
                        items={placementItems}
                        label="Label"
                        placeholder="Left-end"
                    />
                </div>
            </div>,
        );

        cy.matchImageSnapshot();
    });

    it('listWidth', () => {
        cy.viewport(500, 500);

        mount(<Combobox listWidth="400px" items={items} label="Label" placeholder="Placeholder" alwaysOpened />);

        cy.matchImageSnapshot();
    });

    it('listMaxHeight', () => {
        cy.viewport(1000, 500);

        mount(
            <div style={{ display: 'grid', gap: '20px', gridTemplateColumns: 'repeat(2, 400px)' }}>
                <Combobox listMaxHeight="400px" items={items} label="Label" placeholder="Placeholder" alwaysOpened />
                <Combobox listMaxHeight="20rem" items={items} label="Label" placeholder="Placeholder" alwaysOpened />
            </div>,
        );

        cy.matchImageSnapshot();
    });

    it('listMaxHeight with long list', () => {
        cy.viewport(1000, 500);

        const itemsHuge = Array(100)
            .fill(1)
            .map((_, i) => ({ value: i.toString(), label: i.toString() }));

        mount(
            <div style={{ display: 'grid', gap: '20px', gridTemplateColumns: 'repeat(2, 400px)' }}>
                <Combobox
                    listMaxHeight="400px"
                    items={itemsHuge}
                    label="Label"
                    placeholder="Placeholder"
                    alwaysOpened
                />
                <Combobox
                    listMaxHeight="20rem"
                    items={itemsHuge}
                    label="Label"
                    placeholder="Placeholder"
                    alwaysOpened
                />
            </div>,
        );

        cy.matchImageSnapshot();
    });

    it('virtual', () => {
        cy.viewport(1280, 599);

        const itemsHuge = Array(100)
            .fill(1)
            .map((_, i) => ({ value: i.toString(), label: i.toString() }));

        mount(
            <div style={{ display: 'grid', gap: '20px', gridTemplateColumns: 'repeat(3, 400px)' }}>
                <Combobox items={itemsHuge} label="Label" placeholder="Placeholder" alwaysOpened virtual />
                <Combobox
                    listMaxHeight="400px"
                    items={itemsHuge}
                    label="Label"
                    placeholder="Placeholder"
                    alwaysOpened
                    virtual
                />
                <Combobox
                    listMaxHeight="20rem"
                    items={itemsHuge}
                    label="Label"
                    placeholder="Placeholder"
                    alwaysOpened
                    virtual
                />
            </div>,
        );

        cy.matchImageSnapshot();
    });

    it('portal ref', () => {
        cy.viewport(1000, 400);

        const Component = () => {
            const ref = useRef(null);

            return (
                <>
                    <div id="combobox-wrapper">
                        <Combobox
                            portal={ref}
                            id="combobox"
                            items={items}
                            label="Label"
                            placeholder="Placeholder"
                            listWidth="300px"
                        />
                    </div>

                    <div id="portal-root" ref={ref} />
                </>
            );
        };

        mount(<Component />);

        cy.get('#combobox').click();
        cy.get('#combobox-wrapper [data-floating-ui-portal]').should('not.exist');
        cy.get('#portal-root [data-floating-ui-portal]').should('exist');

        cy.get('[id$="south_america"]').click();
        cy.get('[id$="tree_level_2"]').should('be.visible');

        cy.get('[id$="brazil"]').click();
        cy.get('[id$="tree_level_3"]').should('be.visible');
    });

    it('renderItem', () => {
        cy.viewport(500, 200);

        mount(
            <Combobox
                renderItem={(item) => <div>{item.name}</div>}
                id="combobox"
                items={[
                    { value: 'item1', label: 'Item 1', name: 'Ivan' },
                    { value: 'item2', label: 'Item 2', name: 'Alexey' },
                ]}
                label="Label"
                placeholder="Placeholder"
            />,
        );

        cy.get('#combobox').click();

        cy.matchImageSnapshot();
    });

    it('renderTarget single', () => {
        const renderTarget = cy.stub().as('renderTarget');

        renderTarget.callsFake((item, opened) => (
            <button type="button" id="custom-target">
                {item?.label || 'Placeholder'} {opened ? 'opened' : 'closed'}
            </button>
        ));

        const Component = () => {
            const [value, setValue] = useState('');

            return (
                <Combobox id="combobox" items={items} value={value} onChange={setValue} renderTarget={renderTarget} />
            );
        };

        mount(<Component />);

        cy.get('#custom-target').should('contain.text', 'Placeholder closed');
        cy.get('@renderTarget').then((stub) => {
            expect(stub.lastCall.args[0]).to.equal(null);
        });
        cy.get('@renderTarget').its('lastCall.args.1').should('equal', false);

        cy.get('#custom-target').click();

        cy.get('#custom-target').should('contain.text', 'Placeholder opened');
        cy.get('@renderTarget').its('lastCall.args.1').should('equal', true);

        cy.contains('Северная Америка').click();

        cy.get('#custom-target').should('contain.text', 'Северная Америка');
        cy.get('@renderTarget').then((stub) => {
            expect(stub.lastCall.args[0]).to.include({ value: 'north_america', label: 'Северная Америка' });
        });
        cy.get('@renderTarget').its('lastCall.args.1').should('equal', false);
    });

    it('renderTarget multiple', () => {
        const renderTarget = cy.stub().as('renderTarget');

        renderTarget.callsFake((selectedItems, opened) => (
            <button type="button" id="custom-target">
                {selectedItems.length ? selectedItems.map((item) => item.label).join(', ') : 'Empty'}{' '}
                {opened ? 'opened' : 'closed'}
            </button>
        ));

        const Component = () => {
            const [value, setValue] = useState<string[]>([]);

            return (
                <Combobox
                    id="combobox"
                    multiple
                    items={[
                        { value: 'north_america', label: 'Северная Америка' },
                        { value: 'europe', label: 'Европа' },
                    ]}
                    value={value}
                    onChange={setValue}
                    renderTarget={renderTarget}
                />
            );
        };

        mount(<Component />);

        cy.get('#custom-target').should('contain.text', 'Empty closed');
        cy.get('@renderTarget').its('lastCall.args.0').should('deep.equal', []);
        cy.get('@renderTarget').its('lastCall.args.1').should('equal', false);

        cy.get('#custom-target').click();

        cy.get('#custom-target').should('contain.text', 'Empty opened');
        cy.get('@renderTarget').its('lastCall.args.1').should('equal', true);

        cy.contains('Северная Америка').click();
        cy.contains('Европа').click();

        cy.get('#custom-target').should('contain.text', 'Северная Америка, Европа opened');
        cy.get('@renderTarget')
            .its('lastCall.args.0')
            .then((selectedItems) => {
                expect(selectedItems.map(({ value, label }) => ({ value, label }))).to.deep.equal([
                    { value: 'north_america', label: 'Северная Америка' },
                    { value: 'europe', label: 'Европа' },
                ]);
            });
        cy.get('@renderTarget').its('lastCall.args.1').should('equal', true);
    });

    it('renderTarget with search keeps filtering and keyboard navigation', () => {
        cy.viewport(500, 400);

        const renderTarget = cy.stub().as('renderTarget');

        renderTarget.callsFake((item, opened, textProps) => (
            <div
                id="custom-target"
                style={{ display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid gray', padding: '8px' }}
            >
                <span>{item?.label || 'Placeholder'}</span>
                <input
                    id="custom-target-input"
                    value={textProps?.textValue || ''}
                    onChange={(event) => textProps?.onTextValueChange(event.target.value)}
                />
                <span>{opened ? 'opened' : 'closed'}</span>
            </div>
        ));

        const Component = () => {
            const [value, setValue] = useState('');

            return (
                <Combobox
                    id="combobox"
                    items={[
                        { value: 'north_america', label: 'Северная Америка' },
                        { value: 'brazil', label: 'Бразилия' },
                    ]}
                    value={value}
                    onChange={setValue}
                    renderTarget={renderTarget}
                />
            );
        };

        mount(<Component />);

        cy.get('#custom-target-input').click();
        cy.get('#custom-target-input').type('Браз');

        // Ввод фильтрует список.
        cy.contains('Бразилия').should('exist');
        cy.contains('Северная Америка').should('not.exist');

        // Строка поиска приходит третьим аргументом.
        cy.get('@renderTarget').then((stub) => {
            expect(stub.lastCall.args[2]).to.include({ textValue: 'Браз' });
        });

        cy.contains('Бразилия').click();

        // После выбора строка поиска сбрасывается.
        cy.get('@renderTarget').then((stub) => {
            expect(stub.lastCall.args[0]).to.include({ value: 'brazil', label: 'Бразилия' });
            expect(stub.lastCall.args[2]).to.include({ textValue: '' });
        });
        cy.get('#custom-target-input').should('have.value', '');
    });

    it('isTargetAmount', () => {
        cy.viewport(500, 300);

        const Component = () => {
            const [value, setValue] = useState(['africa', 'north_america']);

            return (
                <>
                    <Combobox
                        isTargetAmount
                        multiple
                        id="combobox1"
                        items={items}
                        label="Label"
                        placeholder="Placeholder"
                        closeAfterSelect
                    />

                    <br />

                    <Combobox
                        isTargetAmount
                        targetAmount="999"
                        multiple
                        id="combobox2"
                        items={items}
                        label="Label"
                        placeholder="Placeholder"
                        closeAfterSelect
                    />

                    <br />

                    <Combobox
                        isTargetAmount
                        multiple
                        id="combobox3"
                        items={items}
                        label="Label"
                        placeholder="Placeholder"
                        value={value}
                        onChange={setValue}
                    />
                </>
            );
        };

        mount(<Component />);

        cy.get('#combobox1').click();
        cy.pressKey('ArrowDown').pressKey('ArrowDown').pressKey('Enter');

        cy.get('#combobox2').click();
        cy.pressKey('ArrowDown').pressKey('ArrowDown').pressKey('Enter');

        cy.get('.chip-item div svg').last().click();

        cy.matchImageSnapshot();
    });

    it('renderValue', () => {
        cy.viewport(500, 500);

        mount(
            <>
                <div id="combobox1">
                    <Combobox
                        renderValue={(item) => item.value}
                        id="single"
                        items={items}
                        label="Single"
                        placeholder="Placeholder"
                    />
                </div>

                <br />

                <div id="combobox2">
                    <Combobox
                        renderValue={(item) => item.value}
                        id="multiple"
                        multiple
                        items={items}
                        label="Multiple"
                        placeholder="Placeholder"
                        closeAfterSelect
                    />
                </div>
            </>,
        );

        cy.get('#single').click();
        cy.get('#combobox1 [id$="north_america"]').click();
        cy.get('#multiple').click();
        cy.get('#combobox2 [id$="north_america"]').click();

        cy.matchImageSnapshot();
    });

    it('closeAfterSelect, single', () => {
        cy.viewport(700, 500);

        mount(
            <div style={{ display: 'flex', gap: '30px' }}>
                <div id="combobox1" style={{ width: '300px' }}>
                    <Combobox id="single1" items={items} label="Label" placeholder="Placeholder" />
                </div>

                <div id="combobox2" style={{ width: '300px' }}>
                    <Combobox
                        id="single2"
                        closeAfterSelect={false}
                        items={items}
                        label="Label"
                        placeholder="Placeholder"
                    />
                </div>
            </div>,
        );

        cy.get('#single1').click();
        cy.get('#single1').should('be.focused');
        cy.get('#combobox1 [id$="tree_level_1"]').should('be.visible');
        cy.get('#combobox1 [id$="north_america"]').click();
        cy.get('#combobox1 [id$="tree_level_1"]').should('not.exist');
        cy.get('#single1').should('not.be.focused');

        cy.get('#single2').click();
        cy.get('#single2').should('be.focused');
        cy.get('#combobox2 [id$="tree_level_1"]').should('be.visible');
        cy.get('#combobox2 [id$="north_america"]').click();
        cy.get('#combobox2 [id$="tree_level_1"]').should('be.visible');
        cy.get('#single1').should('not.be.focused');
    });

    it('closeAfterSelect, multiple', () => {
        cy.viewport(700, 500);

        mount(
            <div style={{ display: 'flex', gap: '30px' }}>
                <div id="combobox1" style={{ width: '300px' }}>
                    <Combobox id="multiple1" multiple items={items} label="Label" placeholder="Placeholder" />
                </div>

                <div id="combobox2" style={{ width: '300px' }}>
                    <Combobox
                        id="multiple2"
                        closeAfterSelect
                        multiple
                        items={items}
                        label="Label"
                        placeholder="Placeholder"
                    />
                </div>
            </div>,
        );

        cy.get('#multiple1').click();
        cy.get('#multiple1').should('be.focused');
        cy.get('#combobox1 [id$="tree_level_1"]').should('be.visible');
        cy.get('#combobox1 [id$="north_america"]').click();
        cy.get('#combobox1 [id$="tree_level_1"]').should('be.visible');
        cy.get('#multiple1').should('not.be.focused');

        cy.get('#multiple2').click();
        cy.get('#multiple2').should('be.focused');
        cy.get('#combobox2 [id$="tree_level_1"]').should('be.visible');
        cy.get('#combobox2 [id$="north_america"]').click();
        cy.get('#combobox2 [id$="tree_level_1"]').should('not.exist');
        cy.get('#multiple2').should('not.be.focused');
    });

    it('required, requiredPlacement', () => {
        cy.viewport(500, 100);

        mount(
            <div style={{ display: 'flex', gap: '30px' }}>
                <div style={{ width: '200px' }}>
                    <Combobox required hasRequiredIndicator items={items} label="Label" placeholder="Placeholder" />
                </div>

                <div style={{ width: '200px' }}>
                    <Combobox
                        required
                        hasRequiredIndicator
                        requiredPlacement="left"
                        items={items}
                        label="Label"
                        placeholder="Placeholder"
                    />
                </div>
            </div>,
        );

        cy.matchImageSnapshot();
    });

    it('optional', () => {
        cy.viewport(400, 100);

        mount(
            <div style={{ display: 'flex', gap: '30px' }}>
                <div style={{ width: '300px' }}>
                    <Combobox optional items={items} label="Label" placeholder="Placeholder" />
                </div>
            </div>,
        );

        cy.matchImageSnapshot();
    });

    it('item data-attrs', () => {
        cy.viewport(400, 100);

        mount(
            <div style={{ width: '300px' }}>
                <Combobox id="single" items={items} label="Label" placeholder="Placeholder" />
            </div>,
        );

        cy.get('#single').click();
        cy.get('[id$="tree_level_1"]').should('be.visible');

        cy.get('[id$="north_america"]').should('have.class', 'test-classname');
        cy.get('[id$="north_america"]').should('have.attr', 'data-name', 'test-data-name');
    });

    it('zIndex', () => {
        mount(
            <div style={{ width: '300px' }}>
                <Combobox id="single" items={items} label="Label" placeholder="Placeholder" zIndex={10000} />
            </div>,
        );

        cy.get('#single').click();

        cy.get('[data-floating-ui-portal] > div').should('have.css', 'z-index', '10000');
    });

    it('beforeList', () => {
        cy.viewport(400, 400);

        mount(
            <div style={{ width: '300px' }}>
                <Combobox
                    id="single"
                    items={items}
                    label="Label"
                    placeholder="Placeholder"
                    beforeList="Content before list"
                />
            </div>,
        );

        cy.get('#single').click();

        cy.matchImageSnapshot();
    });

    it('afterList', () => {
        cy.viewport(400, 400);

        mount(
            <div style={{ width: '300px' }}>
                <Combobox
                    id="single"
                    items={items}
                    label="Label"
                    placeholder="Placeholder"
                    afterList="Content after list"
                />
            </div>,
        );

        cy.get('#single').click();

        cy.matchImageSnapshot();
    });

    it('beforeList and afterList on scroll', () => {
        cy.viewport(400, 400);

        mount(
            <div style={{ width: '300px' }}>
                <Combobox
                    items={items}
                    label="Label"
                    placeholder="Placeholder"
                    listMaxHeight="150px"
                    alwaysOpened
                    beforeList="Content before list"
                    afterList="Content after list"
                />
            </div>,
        );

        cy.get('[id$="tree_level_1"]').scrollTo(0, 50);

        cy.matchImageSnapshot();
    });

    it('selectAll button', () => {
        cy.viewport(400, 300);

        mount(
            <div style={{ width: '300px' }}>
                <Combobox
                    id="combobox"
                    items={items}
                    label="Label"
                    placeholder="Placeholder"
                    multiple
                    selectAllOptions={{
                        label: 'Выбрать не совсем все',
                    }}
                    listMaxHeight="150px"
                />
            </div>,
        );

        cy.get('#combobox').click();

        cy.matchImageSnapshot();
    });

    it('selectAllSticky', () => {
        cy.viewport(400, 300);

        mount(
            <div style={{ width: '300px' }}>
                <Combobox
                    id="combobox"
                    items={items}
                    label="Label"
                    placeholder="Placeholder"
                    multiple
                    selectAllOptions={{
                        label: 'Выбрать всё',
                        sticky: true,
                    }}
                    listMaxHeight="180px"
                />
            </div>,
        );

        cy.get('#combobox').click();
        cy.contains('Азия').scrollIntoView();

        cy.matchImageSnapshot();
    });

    it('item disabled', () => {
        cy.viewport(400, 100);

        const Component = () => {
            const [value, setValue] = useState(['africa']);

            return (
                <div style={{ display: 'flex', gap: '30px' }}>
                    <div style={{ width: '300px' }}>
                        <Combobox
                            multiple
                            value={value}
                            onChange={setValue}
                            items={items}
                            label="Label"
                            placeholder="Placeholder"
                        />
                    </div>
                </div>
            );
        };

        mount(<Component />);

        cy.matchImageSnapshot();
    });

    it('mode', () => {
        cy.viewport(1000, 400);

        mount(
            <div style={{ width: '300px' }}>
                <Combobox id="single" items={items} label="Label" placeholder="Placeholder" mode="radio" />
            </div>,
        );

        cy.get('#single').click();
        cy.contains('Северная Америка').click();
        cy.get('[id$="tree_level_1"]').should('not.exist');
        cy.get('#single').should('have.value', 'Северная Америка');

        cy.get('#single').click();
        cy.contains('Северная Америка').click();
        cy.get('[id$="tree_level_1"]').should('not.exist');
        cy.get('#single').should('have.value', 'Северная Америка');

        cy.get('body').click('topRight');
        cy.get('body').tab();
        // tab() выделяет текст поля, а синтетический keydown в WebKit не снимает выделение, как реальная клавиша.
        cy.get<HTMLInputElement>('#single')
            .should('be.focused')
            .then(([input]) => input.setSelectionRange(input.value.length, input.value.length));
        cy.pressKey('ArrowDown')
            .pressKey('ArrowDown')
            .pressKey('ArrowRight')
            .pressKey('ArrowRight')
            .pressKey('ArrowRight')
            .pressKey('ArrowRight')
            .pressKey('Enter');
        cy.get('[id$="tree_level_1"]').should('not.exist');
        cy.get('#single').should('have.value', 'Рио-де-Жанейро');

        cy.get('#single').should('be.focused');
        cy.pressKey('ArrowDown')
            .pressKey('ArrowDown')
            .pressKey('ArrowRight')
            .pressKey('ArrowRight')
            .pressKey('ArrowRight')
            .pressKey('ArrowRight')
            .pressKey('Enter');
        cy.get('[id$="tree_level_1"]').should('not.exist');
        cy.get('#single').should('have.value', 'Рио-де-Жанейро');
    });

    (['outer', 'inner'] as const).forEach((labelPlacement) => {
        (['hover', 'click'] as const).forEach((hintTrigger) => {
            it(`click targets: labelPlacement=${labelPlacement}, hintTrigger=${hintTrigger}`, () => {
                const onToggle = cy.stub().as('onToggle');
                const onLinkClick = cy.stub().as('onLinkClick');

                mount(
                    <Combobox
                        items={items}
                        label="Field label"
                        labelPlacement={labelPlacement}
                        helperText={
                            <a href="#instructions" onClick={onLinkClick}>
                                Instructions
                            </a>
                        }
                        hintText="Field hint"
                        hintTrigger={hintTrigger}
                        hintTargetPlacement={labelPlacement}
                        hintTargetIcon={<span data-testid="hint-icon">?</span>}
                        onToggle={onToggle}
                    />,
                );

                cy.contains('Instructions').click();
                cy.get('@onLinkClick').should('have.been.calledOnce');
                cy.get('[data-testid="hint-icon"]').click();
                if (hintTrigger === 'hover') {
                    cy.get('[data-testid="hint-icon"]').trigger('mouseover');
                }
                cy.contains('Field hint').should('be.visible').click({ force: true });
                cy.get('@onToggle').should('not.have.been.called');
                cy.get('[id$="tree_level_1"]').should('not.exist');

                cy.contains('label', 'Field label').click({ force: labelPlacement === 'inner' });
                cy.get('[id$="tree_level_1"]').should('be.visible');
                cy.get('@onToggle').should('have.been.calledOnce');

                cy.get('input').first().focus().pressKey('Escape');
                cy.get('.input-wrapper').click(8, 8);
                cy.get('[id$="tree_level_1"]').should('be.visible');
                cy.get('@onToggle').its('callCount').should('equal', 3);
            });
        });
    });

    // TODO(unit-tests): opens once on input clicks and reports dismissal on outside click
    it('onToggle', () => {
        cy.viewport(400, 300);

        const onToggle = cy.stub().as('onToggle');

        mount(
            <div style={{ width: '300px' }}>
                <Combobox id="combobox" items={items} label="Label" placeholder="Placeholder" onToggle={onToggle} />
            </div>,
        );

        cy.get('#combobox').click();
        cy.get('[id$="tree_level_1"]').should('be.visible');
        cy.get('@onToggle').should('have.been.calledOnce');
        cy.get('@onToggle').should('have.been.calledWith', true);

        cy.get('#combobox').click();
        cy.get('[id$="tree_level_1"]').should('be.visible');
        cy.get('@onToggle').should('have.been.calledOnce');

        cy.get('body').click('bottomRight');
        cy.get('[id$="tree_level_1"]').should('not.exist');
        cy.get('@onToggle').should('have.been.calledTwice');
        cy.get('@onToggle').should('have.been.calledWith', false);

        cy.get('.combobox-target-arrow').click();
        cy.get('[id$="tree_level_1"]').should('be.visible');
        cy.get('input#combobox').should('not.be.focused');
        cy.get('@onToggle').should('have.been.calledThrice');
        cy.get('@onToggle').should('have.been.calledWith', true);

        cy.get('.combobox-target-arrow').click();
        cy.get('[id$="tree_level_1"]').should('not.exist');
        cy.get('input#combobox').should('not.be.focused');
        cy.get('@onToggle').its('callCount').should('equal', 4);
        cy.get('@onToggle').should('have.been.calledWith', false);

        cy.get('body').click('topRight');
        cy.get('body').tab();
        cy.get('input#combobox').should('be.focused');
        cy.get('[id$="tree_level_1"]').should('not.exist');
        cy.get('@onToggle').its('callCount').should('equal', 4);

        cy.pressKey('ArrowDown');
        cy.get('[id$="tree_level_1"]').should('be.visible');
        cy.get('input#combobox').should('be.focused');
        cy.get('@onToggle').its('callCount').should('equal', 5);
        cy.get('@onToggle').should('have.been.calledWith', true);

        cy.pressKey('Escape');
        cy.get('[id$="tree_level_1"]').should('not.exist');
        cy.get('input#combobox').should('be.focused');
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
    });

    it('prop: onChange', () => {
        cy.viewport(400, 300);

        const onChange = cy.stub().as('onChange');

        mount(
            <div style={{ width: '300px' }}>
                <Combobox id="combobox" items={items} label="Label" placeholder="Placeholder" onChange={onChange} />
            </div>,
        );

        cy.get('#combobox').click();
        cy.get('[id$="north_america"]').click();

        cy.get('@onChange').should('have.been.calledOnce');
        cy.get('@onChange').should('have.been.calledWith', 'north_america');
        cy.get('@onChange').its('firstCall.args.1.value').should('eq', 'north_america');
    });

    // TODO(unit-tests): calls the custom select-all action once when activated from the results
    it('prop: onClick', () => {
        cy.viewport(400, 300);

        const simpleItems = [
            { value: 'item1', label: 'Item 1' },
            { value: 'item2', label: 'Item 2' },
        ];

        const onClick = cy.spy().as('selectAllOnClick');

        mount(
            <div style={{ width: '300px' }}>
                <Combobox
                    id="combobox"
                    items={simpleItems}
                    label="Label"
                    placeholder="Placeholder"
                    multiple
                    selectAllOptions={{
                        label: 'Выбрать всё',
                        onClick,
                    }}
                />
            </div>,
        );

        cy.get('#combobox').click();
        cy.contains('Выбрать всё').click();

        cy.get('@selectAllOnClick').should('have.been.calledOnce');
    });

    it('treeView, single mode', () => {
        cy.viewport(400, 599);

        const Component = () => {
            const [value, setValue] = useState('rio_de_janeiro');

            return (
                <div style={{ width: '300px' }}>
                    <Combobox
                        id="combobox"
                        value={value}
                        onChange={setValue}
                        items={items}
                        label="Label"
                        placeholder="Placeholder"
                        treeView
                    />
                </div>
            );
        };

        mount(<Component />);

        cy.get('#combobox').click('bottomRight');
        cy.contains('div', 'Южная Америка').click();
        cy.contains('div', 'Бразилия').click();

        cy.matchImageSnapshot();
    });

    it('treeView, multiple mode', () => {
        cy.viewport(400, 599);

        const Component = () => {
            const [value, setValue] = useState(['rio_de_janeiro']);

            return (
                <div style={{ width: '300px' }}>
                    <Combobox
                        id="combobox"
                        multiple
                        value={value}
                        onChange={setValue}
                        items={items}
                        label="Label"
                        placeholder="Placeholder"
                        treeView
                    />
                </div>
            );
        };

        mount(<Component />);

        cy.get('#combobox').click('bottomRight');
        cy.contains('div', 'Южная Америка').click();
        cy.contains('div', 'Бразилия').click();

        cy.matchImageSnapshot();
    });

    it('treeView, arrowPlacement=right', () => {
        cy.viewport(400, 599);

        mount(
            <div style={{ width: '300px' }}>
                <Combobox
                    id="combobox"
                    label="Label"
                    items={items}
                    placeholder="Placeholder"
                    treeView
                    arrowPlacement="right"
                />
            </div>,
        );

        cy.get('#combobox').click();
        cy.contains('div', 'Южная Америка').click();

        cy.matchImageSnapshot();
    });

    it('treeView, multiple arrowPlacement=right', () => {
        cy.viewport(400, 599);

        mount(
            <div style={{ width: '300px' }}>
                <Combobox
                    id="combobox"
                    label="Label"
                    items={items}
                    multiple
                    placeholder="Placeholder"
                    treeView
                    arrowPlacement="right"
                />
            </div>,
        );

        cy.get('#combobox').click();
        cy.contains('div', 'Южная Америка').click();

        cy.matchImageSnapshot();
    });

    it('onChange + renderValue + multiple + async items change', () => {
        const list1 = [
            { value: 'item1', label: 'Item 1' },
            { value: 'item2', label: 'Item 2' },
            { value: 'item3', label: 'Item 3' },
        ];

        const list2 = [
            { value: 'item4', label: 'Item 4' },
            { value: 'item5', label: 'Item 5' },
            { value: 'item6', label: 'Item 6' },
        ];

        const handleChange = cy.stub().as('onChange');

        const Component = () => {
            const [data, setData] = React.useState(list1);

            return (
                <>
                    <button type="button" id="list1" onClick={() => setData(list1)}>
                        set list 1
                    </button>
                    <button type="button" id="list2" onClick={() => setData(list2)}>
                        set list 2
                    </button>

                    <div style={{ width: '300px' }}>
                        <Combobox
                            id="combobox"
                            multiple
                            onChange={handleChange}
                            items={data}
                            label="Label"
                            placeholder="Placeholder"
                            renderValue={(item) => {
                                if (item.value === 'item2') {
                                    return 'Item 2';
                                }

                                return item.label;
                            }}
                        />
                    </div>
                </>
            );
        };

        mount(<Component />);

        cy.get('#combobox').click();
        cy.get('[id$="item1"]').click();
        cy.get('[id$="item2"]').click();
        cy.get('#list2').click();
        cy.get('#combobox').click();
        cy.get('[id$="item4"]').click();
        cy.get('button').contains('Item 2').click();
        cy.get('@onChange').its('lastCall.args.0').should('deep.equal', ['item4', 'item1']);
        cy.get('@onChange').its('lastCall.args.1').should('deep.equal', { value: 'item2', label: 'Item 2' });
        cy.get('[id$="item4"]').click();
        cy.get('@onChange').its('lastCall.args.0').should('deep.equal', ['item1']);
        cy.get('@onChange').its('lastCall.args.1').should('include', { value: 'item4', label: 'Item 4' });
    });

    it('filterValue', () => {
        const handleChangeValue = cy.stub().as('onChangeValue');

        const Component = () => {
            const filterValue = (val: string) => {
                return val !== '123';
            };

            return (
                <div style={{ width: '300px' }}>
                    <Combobox id="combobox" onChangeValue={handleChangeValue} filterValue={filterValue} items={items} />
                </div>
            );
        };

        mount(<Component />);

        cy.get('#combobox').type('1');
        cy.get('@onChangeValue').its('lastCall.args.0').should('equal', '1');
        cy.get('#combobox').type('2');
        cy.get('@onChangeValue').its('lastCall.args.0').should('equal', '12');
        cy.get('#combobox').type('3');
        cy.get('@onChangeValue').should('have.been.calledTwice');
        cy.get('#combobox').type('{backspace}');
        cy.get('@onChangeValue').its('lastCall.args.0').should('equal', '1');
        cy.get('@onChangeValue').should('have.been.calledThrice');
    });

    // TODO(unit-tests): commits the clicked result without reporting another query change
    // TODO(unit-tests): reports the typed query and filters results without selecting an item
    it('onChangeValue: triggers only on user input', () => {
        const handleSingleChangeValue = cy.stub().as('onSingleChangeValue');
        const handleMultipleChangeValue = cy.stub().as('onMultipleChangeValue');

        mount(
            <div style={{ display: 'flex', gap: '1rem' }}>
                <Combobox id="single" onChangeValue={handleSingleChangeValue} items={flatItems} />
                <Combobox id="multiple" onChangeValue={handleMultipleChangeValue} items={flatItems} multiple />
            </div>,
        );

        cy.get('#single').type('Па');
        cy.get('@onSingleChangeValue').should('have.been.calledTwice');

        cy.get('[id$="paris"]').click();
        cy.get('@onSingleChangeValue').should('have.been.calledTwice');

        cy.get('#single').click().type('Л').type('{esc}');
        cy.get('@onSingleChangeValue').should('have.been.calledThrice');

        cy.get('#multiple').type('Па');
        cy.get('@onMultipleChangeValue').should('have.been.calledTwice');

        cy.get('[id$="paris"]').click();
        cy.get('#multiple').should('have.value', '');
        cy.get('@onMultipleChangeValue').should('have.been.calledTwice');
    });

    it('renderSelectionIcon', () => {
        cy.viewport(1200, 400);

        const Component = () => {
            const [singleValue1, setSingleValue1] = useState('bogota');
            const [singleValue2, setSingleValue2] = useState('north_america');
            const [multipleValue1, setMultipleValue1] = useState(['bogota']);
            const [multipleValue2, setMultipleValue2] = useState(['north_america']);

            const renderSelectionIcon = (selected: boolean | 'indeterminate') => {
                if (selected === true) {
                    return <div style={{ width: '10px', height: '10px', borderRadius: '100%', background: 'red' }} />;
                }

                if (selected === 'indeterminate') {
                    return <div style={{ width: '10px', height: '10px', background: 'blue' }} />;
                }

                return null;
            };

            return (
                <div style={{ display: 'flex' }}>
                    <div style={{ width: '300px' }}>
                        <Combobox
                            label="Single"
                            alwaysOpened
                            value={singleValue1}
                            onChange={setSingleValue1}
                            items={items}
                            renderSelectionIcon={renderSelectionIcon}
                        />
                    </div>
                    <div style={{ width: '300px' }}>
                        <Combobox
                            label="Single"
                            alwaysOpened
                            value={singleValue2}
                            onChange={setSingleValue2}
                            items={items}
                            renderSelectionIcon={renderSelectionIcon}
                        />
                    </div>
                    <div style={{ width: '300px' }}>
                        <Combobox
                            label="Multiple"
                            alwaysOpened
                            value={multipleValue1}
                            onChange={setMultipleValue1}
                            items={items}
                            renderSelectionIcon={renderSelectionIcon}
                        />
                    </div>
                    <div style={{ width: '300px' }}>
                        <Combobox
                            label="Multiple"
                            alwaysOpened
                            value={multipleValue2}
                            onChange={setMultipleValue2}
                            items={items}
                            renderSelectionIcon={renderSelectionIcon}
                        />
                    </div>
                </div>
            );
        };

        mount(<Component />);

        cy.matchImageSnapshot();
    });

    it('shift', () => {
        cy.viewport(400, 400);

        mount(
            <div style={{ width: '200vw' }}>
                <div style={{ width: '300px' }}>
                    <Combobox id="combobox" placeholder="Placeholder" items={items} shift />
                </div>
            </div>,
        );

        cy.get('#combobox').click();
        cy.window().scrollTo(200, 0);

        cy.matchImageSnapshot();
    });

    it('flip', () => {
        cy.viewport(400, 400);

        mount(
            <div style={{ width: '300px' }}>
                <Combobox id="combobox" placeholder="Placeholder" items={items} flip placement="top" />
            </div>,
        );

        cy.get('#combobox').click();

        cy.matchImageSnapshot();
    });

    it('singleLine=false, treeView=false', () => {
        cy.viewport(400, 400);

        mount(
            <div style={{ width: '300px' }}>
                <Combobox id="combobox" placeholder="Placeholder" items={items} listWidth="150px" />
            </div>,
        );

        cy.get('#combobox').click();

        cy.matchImageSnapshot();
    });

    it('singleLine=false, treeView=true', () => {
        cy.viewport(400, 400);

        mount(
            <div style={{ width: '300px' }}>
                <Combobox id="combobox" placeholder="Placeholder" items={items} treeView listWidth="150px" />
            </div>,
        );

        cy.get('#combobox').click();

        cy.matchImageSnapshot();
    });

    it('singleLine=true, treeView=false', () => {
        cy.viewport(400, 400);

        mount(
            <div style={{ width: '300px' }}>
                <Combobox id="combobox" placeholder="Placeholder" items={items} listWidth="150px" singleLine />
            </div>,
        );

        cy.get('#combobox').click();

        cy.matchImageSnapshot();
    });

    it('singleLine=true, treeView=true', () => {
        cy.viewport(400, 400);

        mount(
            <div style={{ width: '300px' }}>
                <Combobox id="combobox" placeholder="Placeholder" items={items} treeView listWidth="150px" singleLine />
            </div>,
        );

        cy.get('#combobox').click();

        cy.matchImageSnapshot();
    });

    it('behavior: disabled unselected item', () => {
        const disabledItems = [
            {
                value: 'brazil',
                label: 'Бразилия',
                items: [
                    {
                        value: 'rio_de_janeiro',
                        label: 'Рио-де-Жанейро',
                        disabled: true,
                    },
                    {
                        value: 'sao_paulo',
                        label: 'Сан-Паулу',
                    },
                ],
            },
        ];

        mount(
            <div style={{ width: '300px' }}>
                <Combobox id="multiple" multiple label="Список стран" items={disabledItems} />
            </div>,
        );

        cy.get('#multiple').click();
        cy.get('[id$="brazil"]').click();
        cy.get('[id$="brazil"] .checkbox-trigger').click();

        cy.get('[id$="rio_de_janeiro"]').should('have.attr', 'aria-selected', 'false');
        cy.get('[id$="brazil"]').should('have.attr', 'aria-selected', 'true');
        cy.get('[id$="sao_paulo"]').should('have.attr', 'aria-selected', 'true');

        cy.get('[id$="brazil"] .checkbox-trigger').click();

        cy.get('[id$="rio_de_janeiro"]').should('have.attr', 'aria-selected', 'false');
        cy.get('[id$="brazil"]').should('have.attr', 'aria-selected', 'true');
        cy.get('[id$="sao_paulo"]').should('have.attr', 'aria-selected', 'true');
    });

    it('behavior: disabled selected item', () => {
        const disabledItems = [
            {
                value: 'brazil',
                label: 'Бразилия',
                items: [
                    {
                        value: 'rio_de_janeiro',
                        label: 'Рио-де-Жанейро',
                        disabled: true,
                    },
                    {
                        value: 'sao_paulo',
                        label: 'Сан-Паулу',
                    },
                ],
            },
        ];

        const Component = () => {
            const [value, setValue] = useState(['rio_de_janeiro']);

            return (
                <div style={{ width: '300px' }}>
                    <Combobox
                        id="multiple"
                        multiple
                        label="Список стран"
                        items={disabledItems}
                        value={value}
                        onChange={setValue}
                    />
                </div>
            );
        };

        mount(<Component />);

        cy.get('#multiple').click();
        cy.get('[id$="brazil"]').should('have.attr', 'aria-selected', 'true');

        cy.get('[id$="brazil"]').click();
        cy.get('[id$="brazil"] .checkbox-trigger').click();
        cy.get('[id$="rio_de_janeiro"]').should('have.attr', 'aria-selected', 'true');
        cy.get('[id$="brazil"]').should('have.attr', 'aria-selected', 'true');
        cy.get('[id$="sao_paulo"]').should('have.attr', 'aria-selected', 'true');

        cy.get('[id$="brazil"] .checkbox-trigger').click();
        cy.get('[id$="rio_de_janeiro"]').should('have.attr', 'aria-selected', 'true');
        cy.get('[id$="brazil"]').should('have.attr', 'aria-selected', 'true');
        cy.get('[id$="sao_paulo"]').should('have.attr', 'aria-selected', 'false');
    });

    it('behavior: repeated click on target', () => {
        mount(
            <div style={{ width: '300px' }}>
                <Combobox id="single" label="Список стран" items={items} />
            </div>,
        );

        cy.get('#single').click();
        cy.get('[id$="tree_level_1"]').should('be.visible');
        cy.get('input').click();
        cy.get('[id$="tree_level_1"]').should('be.visible');
        cy.get('body').click('bottomRight');
        cy.get('[id$="tree_level_1"]').should('not.exist');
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
        ];

        mount(
            <div style={{ width: '300px' }}>
                <Combobox
                    id="single"
                    placeholder="Placeholder"
                    label="Список стран"
                    items={scrollItems}
                    listMaxHeight="150px"
                />
            </div>,
        );

        cy.get('#single').click();
        cy.contains('div', 'Южная Америка').click();
        cy.contains('div', 'Бразилия').click();

        cy.matchImageSnapshot();
    });

    it('flow: single uncontrolled', () => {
        cy.viewport(1000, 500);

        mount(
            <div style={{ width: '300px' }}>
                <Combobox id="single" label="Label" placeholder="Placeholder" items={items} />
            </div>,
        );

        cy.get('#single').click();
        cy.get('#single').should('be.focused');
        cy.get('[id$="tree_level_1"]').should('be.visible');

        cy.get('[id$="north_america"]').click();
        cy.get('#single').should('not.be.focused');
        cy.get('[id$="tree_level_1"]').should('not.exist');

        cy.get('.label-placement-outer').click();
        cy.get('#single').should('be.focused');
        cy.get('[id$="tree_level_1"]').should('be.visible');
        cy.get('[id$="north_america"] > div:first-child svg').should('exist');
        cy.get('[id$="north_america"]').click();
        cy.get('#single').should('not.be.focused');
        cy.get('[id$="tree_level_1"]').should('not.exist');
        cy.get('[id$="north_america"] > div:first-child svg').should('not.exist');

        cy.get('#single').click();
        cy.get('#single').should('be.focused');
        cy.get('[id$="tree_level_1"]').should('be.visible');
        cy.get('#single').type('Париж');
        cy.get('#single').should('have.value', 'Париж');
        cy.get('[id$="tree_level_1"]').find('li').should('have.length', 1);
        cy.get('[id$="europe"] > div:first-child svg').should('not.exist');
        cy.get('[id$="europe"] > div:nth-child(3) svg').should('exist');
        cy.get('[id$="europe"]').should('not.have.class', 'dropdown-item-is-active');
        cy.get('[id$="europe"]').click();
        cy.get('#single').should('not.be.focused');
        cy.get('[id$="europe"]').should('have.class', 'dropdown-item-is-active');
        cy.get('[id$="tree_level_2"]').should('be.visible');
        cy.get('[id$="tree_level_2"]').find('li').should('have.length', 1);
        cy.get('[id$="europe"] > div:first-child svg').should('not.exist');
        cy.get('[id$="europe"] > div:nth-child(3) svg').should('exist');
        cy.get('[id$="france"]').should('not.have.class', 'dropdown-item-is-active');
        cy.get('[id$="france"]').click();
        cy.get('[id$="france"]').should('have.class', 'dropdown-item-is-active');
        cy.get('[id$="tree_level_3"]').should('be.visible');
        cy.get('[id$="tree_level_3"]').find('li').should('have.length', 1);
        cy.get('[id$="europe"] > div:first-child svg').should('not.exist');
        cy.get('[id$="paris"]').click();
        cy.get('#single').should('not.be.focused');
        cy.get('#single').should('have.value', 'Париж');
        cy.get('[id$="tree_level_1"]').should('not.exist');
    });

    it('flow: single controlled', () => {
        cy.viewport(1000, 500);

        const Component = () => {
            const [value, setValue] = useState('');

            return (
                <div style={{ width: '300px' }}>
                    <Combobox
                        id="single"
                        value={value}
                        onChange={setValue}
                        label="Label"
                        placeholder="Placeholder"
                        items={items}
                    />
                </div>
            );
        };

        mount(<Component />);

        cy.get('#single').click();
        cy.get('#single').should('be.focused');
        cy.get('[id$="tree_level_1"]').should('be.visible');

        cy.get('[id$="north_america"]').click();
        cy.get('#single').should('not.be.focused');
        cy.get('[id$="tree_level_1"]').should('not.exist');

        cy.get('.label-placement-outer').click();
        cy.get('#single').should('be.focused');
        cy.get('[id$="tree_level_1"]').should('be.visible');
        cy.get('[id$="north_america"] > div:first-child svg').should('exist');
        cy.get('[id$="north_america"]').click();
        cy.get('#single').should('not.be.focused');
        cy.get('[id$="tree_level_1"]').should('not.exist');
        cy.get('[id$="north_america"] > div:first-child svg').should('not.exist');

        cy.get('#single').click();
        cy.get('#single').should('be.focused');
        cy.get('[id$="tree_level_1"]').should('be.visible');
        cy.get('#single').type('Париж');
        cy.get('#single').should('have.value', 'Париж');
        cy.get('[id$="tree_level_1"]').find('li').should('have.length', 1);
        cy.get('[id$="europe"] > div:first-child svg').should('not.exist');
        cy.get('[id$="europe"] > div:nth-child(3) svg').should('exist');
        cy.get('[id$="europe"]').should('not.have.class', 'dropdown-item-is-active');
        cy.get('[id$="europe"]').click();
        cy.get('#single').should('not.be.focused');
        cy.get('[id$="europe"]').should('have.class', 'dropdown-item-is-active');
        cy.get('[id$="tree_level_2"]').should('be.visible');
        cy.get('[id$="tree_level_2"]').find('li').should('have.length', 1);
        cy.get('[id$="europe"] > div:first-child svg').should('not.exist');
        cy.get('[id$="europe"] > div:nth-child(3) svg').should('exist');
        cy.get('[id$="france"]').should('not.have.class', 'dropdown-item-is-active');
        cy.get('[id$="france"]').click();
        cy.get('[id$="france"]').should('have.class', 'dropdown-item-is-active');
        cy.get('[id$="tree_level_3"]').should('be.visible');
        cy.get('[id$="tree_level_3"]').find('li').should('have.length', 1);
        cy.get('[id$="europe"] > div:first-child svg').should('not.exist');
        cy.get('[id$="paris"]').click();
        cy.get('#single').should('not.be.focused');
        cy.get('#single').should('have.value', 'Париж');
        cy.get('[id$="tree_level_1"]').should('not.exist');
    });

    it('flow: multiple uncontrolled', () => {
        cy.viewport(1000, 500);

        mount(
            <div style={{ width: '300px' }}>
                <Combobox id="multiple" multiple label="Label" placeholder="Placeholder" items={items} />
            </div>,
        );

        cy.get('#multiple').click();
        cy.get('#multiple').should('be.focused');
        cy.get('[id$="tree_level_1"]').should('be.visible');

        cy.get('[id$="north_america"]').click();
        cy.get('#multiple').should('not.be.focused');
        cy.get('[id$="tree_level_1"]').should('be.visible');
        cy.get('.has-chips').should('exist');
        cy.get('.has-chips button').should('have.length', 1);

        cy.get('.has-chips button svg').click();
        cy.get('#multiple').should('not.be.focused');
        cy.get('[id$="tree_level_1"]').should('be.visible');
        cy.get('.has-chips').should('not.exist');

        cy.get('[id$="south_america"] > div:first-child').click();
        cy.get('[id$="tree_level_1"]').should('be.visible');
        cy.get('.has-chips').should('exist');
        cy.get('.has-chips button').should('have.length', 6);

        cy.get('[id$="south_america"] > div:first-child').click();
        cy.get('[id$="tree_level_1"]').should('be.visible');
        cy.get('.has-chips').should('not.exist');
    });

    it('flow: multiple controlled', () => {
        cy.viewport(1000, 500);

        const Component = () => {
            const [value, setValue] = useState([]);

            return (
                <div style={{ width: '300px' }}>
                    <Combobox
                        id="multiple"
                        value={value}
                        onChange={setValue}
                        multiple
                        label="Label"
                        placeholder="Placeholder"
                        items={items}
                    />
                </div>
            );
        };

        mount(<Component />);

        cy.get('#multiple').click();
        cy.get('#multiple').should('be.focused');
        cy.get('[id$="tree_level_1"]').should('be.visible');

        cy.get('[id$="north_america"]').click();
        cy.get('#multiple').should('not.be.focused');
        cy.get('[id$="tree_level_1"]').should('be.visible');
        cy.get('.has-chips').should('exist');
        cy.get('.has-chips button').should('have.length', 1);

        cy.get('.has-chips button svg').click();
        cy.get('#multiple').should('not.be.focused');
        cy.get('[id$="tree_level_1"]').should('be.visible');
        cy.get('.has-chips').should('not.exist');

        cy.get('[id$="south_america"] > div:first-child').click();
        cy.get('[id$="tree_level_1"]').should('be.visible');
        cy.get('.has-chips').should('exist');
        cy.get('.has-chips button').should('have.length', 6);

        cy.get('[id$="south_america"] > div:first-child').click();
        cy.get('[id$="tree_level_1"]').should('be.visible');
        cy.get('.has-chips').should('not.exist');
    });

    it('uncontrolled: single and multiple with defaultValue', () => {
        const onSingleChange = cy.stub().as('onSingleChange');
        const onMultiChange = cy.stub().as('onMultiChange');

        mount(
            <div style={{ display: 'flex', gap: '30px' }}>
                <div style={{ width: '300px' }}>
                    <Combobox
                        id="uncontrolled-single"
                        defaultValue="north_america"
                        items={items}
                        onChange={onSingleChange}
                    />
                </div>

                <div style={{ width: '300px' }}>
                    <Combobox
                        id="uncontrolled-multiple"
                        multiple
                        defaultValue={['north_america']}
                        items={items}
                        onChange={onMultiChange}
                    />
                </div>
            </div>,
        );

        cy.get('#uncontrolled-single').should('have.value', 'Северная Америка');
        cy.get('#uncontrolled-single').click();
        cy.contains('li', 'Южная Америка').click();
        cy.contains('li', 'Бразилия').click();
        cy.contains('li', 'Сан-Паулу').click();
        cy.get('#uncontrolled-single').should('have.value', 'Сан-Паулу');
        cy.get('@onSingleChange').should('have.been.calledWithMatch', 'sao_paulo', {
            value: 'sao_paulo',
            label: 'Сан-Паулу',
        });

        cy.get('#uncontrolled-multiple')
            .parents('.input-wrapper')
            .find('.chips-wrapper')
            .contains('Северная Америка')
            .should('exist');
        cy.get('#uncontrolled-multiple').click();
        cy.contains('li', 'Южная Америка').click();
        cy.contains('li', 'Бразилия').click();
        cy.contains('li', 'Сан-Паулу').click();
        cy.get('#uncontrolled-multiple')
            .parents('.input-wrapper')
            .find('.chips-wrapper')
            .contains('Сан-Паулу')
            .should('exist');

        cy.get('@onMultiChange').should('have.been.calledWithMatch', ['north_america', 'sao_paulo'], {
            value: 'sao_paulo',
            label: 'Сан-Паулу',
        });
    });

    it('flow: async items loading', () => {
        cy.viewport(500, 500);

        const Component = () => {
            const [options, setOptions] = useState([]);

            setTimeout(() => {
                setOptions(items);
            }, 100);

            return <Combobox id="combobox" items={options} label="Label" placeholder="Placeholder" />;
        };

        mount(<Component />);

        cy.get('#combobox').click();

        cy.contains('li', 'Северная Америка').should('be.visible');

        cy.matchImageSnapshot();
    });

    it('flow: single, async items loading with preset value', () => {
        cy.viewport(500, 500);

        const Component = () => {
            const [value, setValue] = useState('north_america');
            const [options, setOptions] = useState([]);

            setTimeout(() => {
                setOptions(items);
            }, 100);

            return (
                <Combobox
                    id="combobox"
                    value={value}
                    onChange={setValue}
                    items={options}
                    label="Label"
                    placeholder="Placeholder"
                />
            );
        };

        mount(<Component />);

        cy.get('#combobox').should('have.value', 'north_america');

        cy.get('#combobox').should('have.value', 'Северная Америка');
    });

    it('keyboard interactions: single', () => {
        cy.viewport(1000, 500);

        mount(
            <div style={{ width: '300px' }}>
                <Combobox id="single" label="Label" placeholder="Placeholder" items={items} />
            </div>,
        );

        cy.get('body').tab();
        cy.get('#single').should('be.focused');

        // Escape
        cy.pressKey('ArrowDown').pressKey('ArrowDown').pressKey('ArrowRight').pressKey('ArrowRight');
        cy.pressKey('Escape');
        cy.get('[id$="tree_level_1"]').should('not.exist');
        cy.get('[id$="tree_level_2"]').should('not.exist');
        cy.get('[id$="tree_level_3"]').should('not.exist');
        cy.get('#single').should('be.focused');
        cy.pressKey('ArrowDown').pressKey('Enter').pressKey('Escape');
        cy.get('#single').should('be.focused');
        cy.get('#single').should('have.value', 'Северная Америка');
        cy.get('[id$="tree_level_1"]').should('not.exist');

        // Tab
        cy.get('body').tab();
        cy.get('#single').should('have.value', 'Северная Америка');
        cy.get('[id$="tree_level_1"]').should('not.exist');
    });

    it('keyboard interactions: single filtered item', () => {
        const handleChange = cy.stub().as('onChange');

        mount(
            <div style={{ width: '300px' }}>
                <Combobox
                    id="single"
                    label="Label"
                    placeholder="Placeholder"
                    items={flatItems}
                    onChange={handleChange}
                />
            </div>,
        );

        cy.get('#single').click();
        cy.get('#single').type('Париж');
        cy.get('[id$="tree_level_1"]').find('li').should('have.length', 1);
        cy.get('[id$="paris"]').should('be.visible');

        cy.pressKey('ArrowDown');
        cy.pressKey('Enter');

        cy.get('@onChange').its('lastCall.args.0').should('equal', 'paris');
        cy.get('@onChange').its('lastCall.args.1').should('include', { value: 'paris', label: 'Париж' });
        cy.get('#single').should('have.value', 'Париж');
    });

    it('keyboard interactions: single restores label on Esc after search', () => {
        mount(
            <div style={{ width: '300px' }}>
                <Combobox id="single" label="Label" placeholder="Placeholder" items={flatItems} defaultValue="paris" />
            </div>,
        );

        cy.get('#single').should('have.value', 'Париж');
        cy.get('#single').click();
        cy.get('#single').clear().type('zzz');
        cy.get('#single').should('have.value', 'zzz');
        cy.get('[id$="tree_level_1"]').should('be.visible');

        cy.pressKey('Escape');

        cy.get('[id$="tree_level_1"]').should('not.exist');
        cy.get('#single').should('have.value', 'Париж');
    });

    it('keyboard interactions: multiple', () => {
        cy.viewport(1000, 500);

        mount(
            <div style={{ width: '300px' }}>
                <Combobox id="multiple" multiple label="Label" placeholder="Placeholder" items={items} />
            </div>,
        );

        cy.get('body').tab();
        cy.get('#multiple').should('be.focused');

        // Arrow Down
        cy.pressKey('ArrowDown');
        cy.get('[id$="tree_level_1"]').should('be.visible');
        cy.get('[id$="north_america"]').should('have.class', 'dropdown-item-is-focused');
        cy.get('#multiple').should('be.focused');
        cy.pressKey('ArrowDown').pressKey('ArrowDown').pressKey('ArrowDown').pressKey('ArrowDown');
        cy.get('[id$="africa"]').should('have.class', 'dropdown-item-is-focused');
        cy.pressKey('Escape');
        cy.get('#multiple').should('be.focused');

        // Arrow Up
        cy.pressKey('ArrowUp');
        cy.get('[id$="north_america"]').should('have.class', 'dropdown-item-is-focused');
        cy.get('#multiple').should('be.focused');
        cy.pressKey('ArrowUp');
        cy.get('[id$="north_america"]').should('have.class', 'dropdown-item-is-focused');
        cy.pressKey('Escape');
        cy.get('#multiple').should('be.focused');

        // Arrows Right and Left
        cy.pressKey('ArrowDown').pressKey('ArrowDown').pressKey('ArrowRight');
        cy.get('[id$="south_america"]').should('have.class', 'dropdown-item-is-focused');
        cy.get('[id$="south_america"]').should('have.class', 'dropdown-item-is-active');
        cy.get('#multiple').should('be.focused');
        cy.get('[id$="tree_level_2"]').should('be.visible');
        cy.pressKey('ArrowRight');
        cy.get('[id$="south_america"]').should('not.have.class', 'dropdown-item-is-focused');
        cy.get('[id$="brazil"]').should('have.class', 'dropdown-item-is-focused');
        cy.get('[id$="south_america"]').should('have.class', 'dropdown-item-is-active');
        cy.pressKey('ArrowLeft');
        cy.pressKey('ArrowLeft');
        cy.get('[id$="south_america"]').should('have.class', 'dropdown-item-is-focused');
        cy.get('[id$="south_america"]').should('not.have.class', 'dropdown-item-is-active');
        cy.pressKey('ArrowDown')
            .pressKey('ArrowDown')
            .pressKey('ArrowRight')
            .pressKey('ArrowRight')
            .pressKey('ArrowRight')
            .pressKey('ArrowRight');
        cy.get('[id$="tree_level_3"]').should('be.visible');
        cy.get('[id$="beijing"]').should('have.class', 'dropdown-item-is-focused');
        cy.get('[id$="asia"]').should('have.class', 'dropdown-item-is-active');
        cy.get('[id$="china"]').should('have.class', 'dropdown-item-is-active');
        cy.get('#multiple').should('be.focused');
        cy.pressKey('ArrowLeft')
            .pressKey('ArrowLeft')
            .pressKey('ArrowLeft')
            .pressKey('ArrowLeft')
            .pressKey('ArrowLeft');
        cy.get('[id$="tree_level_1"]').should('not.exist');
        cy.get('[id$="tree_level_2"]').should('not.exist');
        cy.get('[id$="tree_level_3"]').should('not.exist');
        cy.get('#multiple').should('be.focused');
        cy.pressKey('ArrowDown').pressKey('ArrowDown').pressKey('ArrowRight');
        cy.pressKey('PageDown');
        cy.get('[id$="africa"]').should('have.class', 'dropdown-item-is-focused');
        cy.get('[id$="south_america"]').should('not.have.class', 'dropdown-item-is-active');
        cy.get('[id$="tree_level_2"]').should('not.exist');
        cy.pressKey('Escape');
        cy.pressKey('ArrowDown').pressKey('ArrowDown').pressKey('ArrowRight');
        cy.pressKey('PageUp');
        cy.get('[id$="north_america"]').should('have.class', 'dropdown-item-is-focused');
        cy.get('[id$="south_america"]').should('not.have.class', 'dropdown-item-is-active');
        cy.get('#tree_level_2').should('not.exist');
        cy.pressKey('Escape');
        cy.get('#multiple').should('be.focused');
        cy.pressKey('ArrowDown').pressKey('ArrowDown').pressKey('ArrowRight');
        cy.pressKey('Home');
        cy.get('[id$="north_america"]').should('have.class', 'dropdown-item-is-focused');
        cy.get('[id$="south_america"]').should('not.have.class', 'dropdown-item-is-active');
        cy.get('#tree_level_2').should('not.exist');
        cy.pressKey('Escape');
        cy.pressKey('ArrowDown').pressKey('ArrowDown').pressKey('ArrowRight');
        cy.pressKey('End');
        cy.get('[id$="africa"]').should('have.class', 'dropdown-item-is-focused');
        cy.get('[id$="south_america"]').should('not.have.class', 'dropdown-item-is-active');
        cy.get('#tree_level_2').should('not.exist');
        cy.pressKey('Escape');
        cy.get('#multiple').should('be.focused');

        // Escape
        cy.pressKey('ArrowDown').pressKey('ArrowDown').pressKey('ArrowRight').pressKey('ArrowRight');
        cy.pressKey('Escape');
        cy.get('[id$="tree_level_1"]').should('not.exist');
        cy.get('[id$="tree_level_2"]').should('not.exist');
        cy.get('[id$="tree_level_3"]').should('not.exist');
        cy.get('#multiple').should('be.focused');

        // Home
        cy.pressKey('Home');
        cy.get('[id$="tree_level_1"]').should('be.visible');
        cy.get('#multiple').should('be.focused');
        cy.get('[id$="north_america"]').should('have.class', 'dropdown-item-is-focused');
        cy.pressKey('Escape');
        cy.get('#multiple').should('be.focused');

        // End
        cy.pressKey('End');
        cy.get('[id$="tree_level_1"]').should('be.visible');
        cy.get('#multiple').should('be.focused');
        cy.get('[id$="africa"]').should('have.class', 'dropdown-item-is-focused');
        cy.pressKey('Escape');
        cy.get('#multiple').should('be.focused');

        // Page Down
        cy.pressKey('PageDown');
        cy.get('[id$="tree_level_1"]').should('not.exist');
        cy.get('#multiple').should('be.focused');
        cy.pressKey('ArrowDown');
        cy.pressKey('PageDown');
        cy.get('#multiple').should('be.focused');
        cy.get('[id$="africa"]').should('have.class', 'dropdown-item-is-focused');
        cy.pressKey('Escape');
        cy.get('#multiple').should('be.focused');

        // Page Up
        cy.pressKey('PageUp');
        cy.get('[id$="tree_level_1"]').should('not.exist');
        cy.get('#multiple').should('be.focused');
        cy.pressKey('ArrowDown');
        cy.pressKey('ArrowDown');
        cy.pressKey('PageUp');
        cy.get('#multiple').should('be.focused');
        cy.get('[id$="north_america"]').should('have.class', 'dropdown-item-is-focused');
        cy.pressKey('Escape');
        cy.get('#multiple').should('be.focused');

        // Enter
        cy.pressKey('Enter');
        cy.get('[id$="tree_level_1"]').should('be.visible');
        cy.pressKey('Enter');
        cy.get('.has-chips').should('exist');
        cy.get('.has-chips button').should('have.length', 1);
        cy.pressKey('Enter');
        cy.get('.has-chips').should('not.exist');
        cy.pressKey('ArrowDown');
        cy.pressKey('Enter');
        cy.get('.has-chips').should('exist');
        cy.get('.has-chips button').should('have.length', 6);
        cy.pressKey('Enter');
        cy.pressKey('Escape');
        cy.get('#multiple').should('be.focused');

        // Chips
        cy.pressKey('Enter');
        cy.pressKey('ArrowDown');
        cy.pressKey('Enter');
        cy.pressKey('ArrowLeft');
        cy.get('[id$="tree_level_1"]').should('not.exist');
        cy.get('.has-chips .chips-wrapper button:last-child').should('have.attr', 'data-focus-visible-added');
        cy.get('.has-chips').should('exist');
        cy.get('.has-chips button').should('have.length', 6);
        cy.pressKey('Backspace');
        cy.get('.has-chips button').should('have.length', 5);
        cy.get('.has-chips .chips-wrapper button:last-child').should('have.attr', 'data-focus-visible-added');
        cy.get('#multiple').should('not.be.focused');
        cy.pressKey('Backspace');
        cy.pressKey('Backspace');
        cy.pressKey('Backspace');
        cy.pressKey('Backspace');
        cy.pressKey('Backspace');
        cy.pressKey('Tab');

        // Tab
        cy.pressKey('ArrowDown').pressKey('Tab');
        cy.get('[id$="tree_level_1"]').should('not.exist');
    });

    it('keyboard interactions: multiple filtered item', () => {
        const handleChange = cy.stub().as('onChange');

        mount(
            <div style={{ width: '300px' }}>
                <Combobox
                    id="multiple"
                    multiple
                    label="Label"
                    placeholder="Placeholder"
                    items={flatItems}
                    onChange={handleChange}
                />
            </div>,
        );

        cy.get('#multiple').click();
        cy.get('#multiple').type('Париж');
        cy.get('[id$="tree_level_1"]').find('li').should('have.length', 1);
        cy.get('[id$="paris"]').should('be.visible');

        cy.pressKey('ArrowDown');
        cy.pressKey('Enter');

        cy.get('@onChange').its('lastCall.args.0').should('deep.equal', ['paris']);
        cy.get('@onChange').its('lastCall.args.1').should('include', { value: 'paris', label: 'Париж' });
        cy.get('.has-chips button').should('include.text', 'Париж');
    });

    it('snapshot: missing value in items', () => {
        cy.viewport(1000, 200);

        const Component = () => {
            const [valueSingle, setValueSingle] = React.useState('minsk');
            const [valueMultiple, setValueMultiple] = React.useState(['minsk', 'lyon']);

            const renderValue = (item) => {
                if (item.value === 'minsk') {
                    return 'Минск';
                }

                return item.label;
            };

            return (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex' }}>
                        <div style={{ width: '400px' }}>
                            <Combobox label="Label" items={items} value={valueSingle} />
                        </div>

                        <div style={{ width: '400px' }}>
                            <Combobox label="Label" multiple items={items} value={valueMultiple} />
                        </div>
                    </div>

                    <div style={{ display: 'flex' }}>
                        <div style={{ width: '400px' }}>
                            <Combobox label="Label" items={items} value={valueSingle} renderValue={renderValue} />
                        </div>

                        <div style={{ width: '400px' }}>
                            <Combobox
                                label="Label"
                                multiple
                                items={items}
                                value={valueMultiple}
                                renderValue={renderValue}
                            />
                        </div>
                    </div>
                </div>
            );
        };

        mount(<Component />);

        cy.matchImageSnapshot();
    });

    it('flow, single: missing value in items', () => {
        cy.viewport(500, 500);

        const Component = () => {
            const [valueSingle, setValueSingle] = React.useState('');

            const handleClick = () => {
                setValueSingle('minsk');
            };

            return (
                <>
                    <button id="btn" type="button" onClick={handleClick}>
                        add missing value
                    </button>

                    <div style={{ display: 'flex' }}>
                        <div style={{ width: '300px' }}>
                            <Combobox
                                label="Label"
                                placeholder="Placeholder"
                                items={items}
                                value={valueSingle}
                                onChange={setValueSingle}
                            />
                        </div>
                    </div>
                </>
            );
        };

        mount(<Component />);

        cy.get('#btn').click();

        cy.matchImageSnapshot();

        cy.get('.input-wrapper')
            .click()
            .type('{backspace}')
            .type('{backspace}')
            .type('{backspace}')
            .type('{backspace}')
            .type('{backspace}');
        cy.get('[id$="north_america"]').click();
        cy.get('.input-wrapper input').should('have.value', 'Северная Америка');
    });

    it('flow, multiple: missing value in items', () => {
        cy.viewport(500, 500);

        const Component = () => {
            const [valueMultiple, setValueMultiple] = React.useState('');

            const handleClick = () => {
                setValueMultiple([...valueMultiple, 'minsk']);
            };

            return (
                <>
                    <button id="btn" type="button" onClick={handleClick}>
                        add missing value
                    </button>

                    <div style={{ display: 'flex' }}>
                        <div style={{ width: '400px' }}>
                            <Combobox
                                multiple
                                label="Label"
                                placeholder="Placeholder"
                                items={items}
                                value={valueMultiple}
                                onChange={setValueMultiple}
                            />
                        </div>
                    </div>
                </>
            );
        };

        mount(<Component />);

        cy.get('#btn').click();
        cy.get('.input-wrapper').click();
        cy.get('[id$="north_america"]').click();

        cy.matchImageSnapshot();

        cy.get('[id$="north_america"]').click();
        cy.get('.chips-wrapper').should('not.include.text', 'Северная Америка');
        cy.get('.chips-wrapper').should('include.text', 'minsk');
        cy.get('.chips-wrapper').get('.chip-item div svg').click();
        cy.get('.chips-wrapper').should('not.exist');
    });

    it('flow, single: update label after getting new items', () => {
        cy.viewport(500, 500);

        let isUpdated = false;

        const Component = () => {
            const [valueSingle, setValueSingle] = React.useState('random_value');
            const [data, setData] = React.useState(items);

            const handleToggle = () => {
                if (!isUpdated) {
                    setData([...data, { value: 'random_value', label: 'Random value' }]);
                }

                isUpdated = true;
            };

            return (
                <div style={{ display: 'flex' }}>
                    <div style={{ width: '300px' }}>
                        <Combobox
                            id="combobox"
                            label="Label"
                            placeholder="Placeholder"
                            items={data}
                            value={valueSingle}
                            onChange={setValueSingle}
                            onToggle={handleToggle}
                        />
                    </div>
                </div>
            );
        };

        mount(<Component />);

        cy.get('#combobox').click();
        cy.get('body').click('bottomRight');
        cy.get('#combobox').click();

        cy.matchImageSnapshot();
    });

    it('flow, multiple: update label after getting new items', () => {
        cy.viewport(500, 500);

        const Component = () => {
            const [valueSingle, setValueSingle] = React.useState(['random_value']);
            const [data, setData] = React.useState(items);

            const handleToggle = () => {
                setData([...data, { value: 'random_value', label: 'Random value' }]);
            };

            return (
                <div style={{ display: 'flex' }}>
                    <div style={{ width: '300px' }}>
                        <Combobox
                            multiple
                            id="combobox"
                            label="Label"
                            placeholder="Placeholder"
                            items={data}
                            value={valueSingle}
                            onChange={setValueSingle}
                            onToggle={handleToggle}
                        />
                    </div>
                </div>
            );
        };

        mount(<Component />);

        cy.get('#combobox').click();

        cy.matchImageSnapshot();
    });

    it('flow: text input + custom filter', () => {
        cy.viewport(500, 500);

        const Component = () => {
            const [data, setData] = React.useState(flatItems);

            const handleChangeValue = (text: string) => {
                const newItems = flatItems.filter(({ label }) => label.toLowerCase().includes(text.toLowerCase()));
                setData(newItems);
            };

            return (
                <div style={{ display: 'flex' }}>
                    <div style={{ width: '300px' }}>
                        <Combobox
                            id="combobox"
                            label="Label"
                            placeholder="Placeholder"
                            items={data}
                            filter={() => true}
                            onChangeValue={handleChangeValue}
                            listMaxHeight="300px"
                        />
                    </div>
                </div>
            );
        };

        mount(<Component />);

        cy.get('#combobox').click();
        cy.focused().type('ри');

        cy.get('#combobox').should('have.value', 'ри');
        cy.get('ul').should('be.visible');
        cy.get('ul').find('li').should('have.length', 4);
    });

    it('flow: single mode, async items loading', () => {
        const Component = () => {
            const [value, setValue] = useState('');
            const [asyncItems, setAsyncItems] = useState([]);

            React.useEffect(() => {
                const t = setTimeout(() => {
                    setAsyncItems([
                        { value: 'A', label: 'A' },
                        { value: 'B', label: 'B' },
                        { value: 'C', label: 'C' },
                    ]);
                }, 10);

                return () => clearTimeout(t);
            }, []);

            return (
                <div style={{ width: '300px' }}>
                    <Combobox
                        id="single"
                        value={value}
                        onChange={setValue}
                        label="Label"
                        placeholder="Placeholder"
                        items={asyncItems}
                    />
                </div>
            );
        };

        mount(<Component />);

        cy.get('#single').click();
        cy.get('[id$="tree_level_1"]').should('be.visible');

        cy.get('[id$="A"]').click();
        cy.get('[id$="tree_level_1"]').should('not.exist');

        cy.get('#single').should('have.value', 'A');

        cy.get('#single').click();
        cy.get('[id$="A"]').should('have.attr', 'aria-selected', 'true');
        cy.get('[id$="B"]').should('have.attr', 'aria-selected', 'false');
        cy.get('[id$="C"]').should('have.attr', 'aria-selected', 'false');
    });

    it('flow: multiple mode, async items loading', () => {
        const Component = () => {
            const [value, setValue] = useState([]);
            const [asyncItems, setAsyncItems] = useState([]);

            React.useEffect(() => {
                const t = setTimeout(() => {
                    setAsyncItems([
                        { value: 'A', label: 'A' },
                        { value: 'B', label: 'B' },
                        { value: 'C', label: 'C' },
                    ]);
                }, 10);

                return () => clearTimeout(t);
            }, []);

            return (
                <div style={{ width: '300px' }}>
                    <Combobox
                        id="multiple"
                        value={value}
                        onChange={setValue}
                        multiple
                        label="Label"
                        placeholder="Placeholder"
                        items={asyncItems}
                    />
                </div>
            );
        };

        mount(<Component />);

        cy.get('#multiple').click();
        cy.get('[id$="tree_level_1"]').should('be.visible');

        cy.get('[id$="A"]').click();
        cy.get('[id$="tree_level_1"]').should('be.visible');
        cy.get('.has-chips').should('exist');
        cy.get('.has-chips button').should('have.length', 1);
        cy.get('.has-chips button').should('include.text', 'A');
        cy.get('[id$="A"]').should('have.attr', 'aria-selected', 'true');
        cy.get('[id$="B"]').should('have.attr', 'aria-selected', 'false');
        cy.get('[id$="C"]').should('have.attr', 'aria-selected', 'false');
    });

    // TODO(unit-tests): emits the native selection change and includes the value in form data when named
    it('native form: single name submits selected value', () => {
        const onSubmit = cy.stub().as('onSubmit');

        const Component = () => {
            const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
                event.preventDefault();

                const formData = new FormData(event.currentTarget);

                onSubmit(Object.fromEntries(formData.entries()));
            };

            return (
                <form onSubmit={handleSubmit}>
                    <button type="submit">submit</button>
                    <div style={{ width: '300px' }}>
                        <Combobox id="single" name="region" label="Label" placeholder="Placeholder" items={flatItems} />
                    </div>
                </form>
            );
        };

        mount(<Component />);

        cy.get('#single').click();
        cy.get('[id$="paris"]').click();
        cy.contains('button', 'submit').click();

        cy.get('@onSubmit').should('have.been.calledWith', {
            region: 'paris',
        });
    });

    // TODO(unit-tests): keeps form data and the change event in sync when named options are added and removed
    it('native form: multiple name submits selected values', () => {
        const onSubmit = cy.stub().as('onSubmit');

        const Component = () => {
            const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
                event.preventDefault();

                const formData = new FormData(event.currentTarget);

                onSubmit({
                    region: formData.getAll('region'),
                });
            };

            return (
                <form onSubmit={handleSubmit}>
                    <button type="submit">submit</button>
                    <div style={{ width: '300px' }}>
                        <Combobox
                            id="multiple"
                            multiple
                            name="region"
                            label="Label"
                            placeholder="Placeholder"
                            items={flatItems}
                        />
                    </div>
                </form>
            );
        };

        mount(<Component />);

        cy.get('#multiple').click();
        cy.get('[id$="paris"]').click();
        cy.get('[id$="lyon"]').click();
        cy.contains('button', 'submit').click();

        cy.get('@onSubmit').should('have.been.calledWith', {
            region: ['paris', 'lyon'],
        });
    });

    it('cascade list selection styles', () => {
        const cascadeItems = [
            { value: 'europe', label: 'Европа' },
            {
                value: 'south_america',
                label: 'Южная Америка',
                items: [
                    { value: 'brazil', label: 'Бразилия' },
                    { value: 'argentina', label: 'Аргентина' },
                ],
            },
        ];
        const Component = () => {
            const [value, setValue] = useState('brazil');

            return (
                <div style={{ width: '300px' }}>
                    <style>{`
                        ul[role='tree'],
                        ul[role='group'] {
                            --plasma-combobox-list-gap: 2px;
                            --plasma-combobox-item-background-selected: rgb(1, 2, 3);
                            --plasma-combobox-item-background-ancestor: rgb(4, 5, 6);
                            --plasma-combobox-item-background-hover: rgb(7, 8, 9);
                            --plasma-combobox-item-selection-slot-display: none;
                            --plasma-combobox-item-ancestor-selection-slot-display: none;
                        }
                    `}</style>
                    <Combobox
                        id="combobox"
                        value={value}
                        onChange={setValue}
                        items={cascadeItems}
                        label="Label"
                        placeholder="Placeholder"
                    />
                </div>
            );
        };

        mount(<Component />);

        cy.get('#combobox').click('bottomRight');

        cy.contains('li', 'Южная Америка')
            .should('have.class', 'dropdown-item-is-ancestor')
            .and('have.css', 'background-color', 'rgb(4, 5, 6)')
            .find('.dropdown-item-ancestor-selection-slot')
            .should('have.css', 'display', 'none');
        cy.contains('li', 'Европа').should('not.have.class', 'dropdown-item-is-selected');
        cy.contains('li', 'Южная Америка')
            .closest('ul')
            .should('have.css', 'display', 'grid')
            .and('have.css', 'row-gap', '2px');

        cy.contains('li', 'Южная Америка').click();

        cy.contains('li', 'Бразилия')
            .should('have.class', 'dropdown-item-is-selected')
            .and('have.css', 'background-color', 'rgb(1, 2, 3)')
            .find('.dropdown-item-selection-slot')
            .should('have.css', 'display', 'none');

        if (Cypress.browser.family !== 'webkit') {
            cy.contains('li', 'Бразилия').realHover();
            cy.contains('li', 'Бразилия').should('have.css', 'background-color', 'rgb(7, 8, 9)');
            cy.contains('li', 'Аргентина').realHover();
            cy.contains('li', 'Аргентина').should('have.css', 'background-color', 'rgb(7, 8, 9)');
        }
    });

    it('cascade list keeps single-line ellipsis', () => {
        const longLabel = 'Очень длинное название пункта списка которое не помещается';

        const Component = () => (
            <div style={{ width: '160px' }}>
                <Combobox
                    id="combobox"
                    items={[{ value: 'long', label: longLabel }]}
                    label="Label"
                    placeholder="Placeholder"
                    listWidth="120px"
                    listMaxHeight="80px"
                    singleLine
                />
            </div>
        );

        mount(<Component />);

        cy.get('#combobox').click('bottomRight');
        cy.contains('li', longLabel).then(($item) => {
            const item = $item[0];
            const title = item.querySelector('.cell-textbox-title') as HTMLElement;
            const list = item.closest('ul') as HTMLElement;

            expect(title.scrollWidth).to.be.greaterThan(title.clientWidth);
            expect(getComputedStyle(title).textOverflow).to.eq('ellipsis');
            expect(Math.round(item.getBoundingClientRect().width)).to.eq(
                Math.round(list.getBoundingClientRect().width),
            );
        });
    });

    it('cascade list does not shrink a wrapped item', () => {
        const longLabel = 'Очень длинное название пункта списка которое не помещается';

        const Component = () => (
            <div style={{ width: '160px' }}>
                <Combobox
                    id="combobox"
                    items={[{ value: 'long', label: longLabel }]}
                    label="Label"
                    placeholder="Placeholder"
                    listWidth="120px"
                    listMaxHeight="80px"
                />
            </div>
        );

        mount(<Component />);

        cy.get('#combobox').click('bottomRight');
        cy.contains('li', longLabel).then(($item) => {
            const itemBox = $item[0].getBoundingClientRect();
            const title = $item[0].querySelector('.cell-textbox-title') as HTMLElement;
            const titleBox = title.getBoundingClientRect();

            expect(titleBox.height).to.be.greaterThan(30);
            expect(itemBox.height).to.be.greaterThan(titleBox.height);
            expect(titleBox.bottom).to.be.at.most(itemBox.bottom + 1);
        });
    });

    it('treeView ignores cascade selection styles', () => {
        const treeItems = [
            { value: 'europe', label: 'Европа' },
            {
                value: 'south_america',
                label: 'Южная Америка',
                items: [{ value: 'brazil', label: 'Бразилия' }],
            },
        ];
        const Component = () => {
            const [value, setValue] = useState('brazil');

            return (
                <div style={{ width: '300px' }}>
                    <Combobox
                        id="combobox"
                        value={value}
                        onChange={setValue}
                        items={treeItems}
                        label="Label"
                        placeholder="Placeholder"
                        treeView
                    />
                </div>
            );
        };

        mount(<Component />);

        cy.get('#combobox').click('bottomRight');
        cy.get('.dropdown-item-is-selected').should('not.exist');
        cy.get('.dropdown-item-is-ancestor').should('not.exist');
        cy.get('[role="treeitem"]').then(($items) => {
            const first = $items[0].getBoundingClientRect();
            const second = $items[1].getBoundingClientRect();

            expect(Math.round(second.top - first.bottom)).to.eq(0);
        });

        cy.contains('[role="treeitem"]', 'Южная Америка').click();
        cy.contains('[role="treeitem"]', 'Бразилия').find('svg').filter(':visible').should('have.length.at.least', 1);
    });

    itSkipCs('long hint above open list', () => {
        mount(
            <div style={{ width: 360 }}>
                <Combobox
                    label="Label"
                    items={[
                        { value: 'smirnov', label: 'Алексей Смирнов' },
                        { value: 'morozova', label: 'Наталья Морозова' },
                        { value: 'gusev', label: 'Александр Гусев' },
                    ]}
                    hintText={longHintText}
                    hintTrigger="hover"
                    hintWidth="10rem"
                    hintPlacement="bottom"
                />
            </div>,
        );

        cy.get('input').click();
        cy.get('[id$="tree_level_1"]').should('be.visible');
        cy.get('.popover-target svg').trigger('mouseover');
        cy.contains(longHintText).should('be.visible');
        cy.get('[id$="tree_level_1"]').should('be.visible');
        cy.matchImageSnapshot();
    });
});

describeFn('Combobox react-hook-form', () => {
    const Combobox = componentExists ? getComponent<ComboboxProps>('Combobox') : () => null;

    it('register: single', () => {
        const onSubmit = cy.stub().as('onSubmit');

        const Component = () => {
            const { register, handleSubmit, watch } = useForm<{ region: string }>({
                defaultValues: {
                    region: 'paris',
                },
            });
            const currentValue = watch('region');

            return (
                <form onSubmit={handleSubmit(onSubmit)}>
                    <button type="submit">submit</button>

                    <div style={{ width: '300px' }}>
                        <Combobox id="combobox-wrapper" items={flatItems} {...register('region')} />
                    </div>
                    <div data-cy="watched">{currentValue}</div>
                </form>
            );
        };

        mount(<Component />);

        cy.get('[data-cy="watched"]').should('have.text', 'paris');
        cy.get('#combobox-wrapper').should('have.value', 'Париж');
        cy.get('#combobox-wrapper').click();
        cy.get('[id$="lyon"]').click();
        cy.get('[data-cy="watched"]').should('have.text', 'lyon');
        cy.get('#combobox-wrapper').should('have.value', 'Лион');
        cy.contains('button', 'submit').click();
        cy.get('@onSubmit').should('have.been.calledWith', {
            region: 'lyon',
        });
    });

    it('register: multiple', () => {
        const onSubmit = cy.stub().as('onSubmit');

        const Component = () => {
            const { register, handleSubmit, watch } = useForm<{ region: string[] }>({
                defaultValues: {
                    region: ['paris'],
                },
            });
            const currentValue = watch('region');

            return (
                <form onSubmit={handleSubmit(onSubmit)}>
                    <button type="submit">submit</button>

                    <div style={{ width: '300px' }}>
                        <Combobox multiple id="combobox-wrapper" items={flatItems} {...register('region')} />
                    </div>
                    <div data-cy="watched">{currentValue.join()}</div>
                </form>
            );
        };

        mount(<Component />);

        cy.get('[data-cy="watched"]').should('have.text', 'paris');
        cy.get('.chips-wrapper').contains('Париж').should('exist');
        cy.get('#combobox-wrapper').click();
        cy.get('[id$="lyon"]').click();
        cy.get('[data-cy="watched"]').should('have.text', 'paris,lyon');
        cy.get('.chips-wrapper').contains('Париж').should('exist');
        cy.get('.chips-wrapper').contains('Лион').should('exist');
        cy.contains('button', 'submit').click();
        cy.get('@onSubmit').should('have.been.calledWith', {
            region: ['paris', 'lyon'],
        });
    });

    it('Controller: single', () => {
        const onSubmit = cy.stub().as('onSubmit');

        const Component = () => {
            const { control, handleSubmit, watch } = useForm<{ region: string }>({
                defaultValues: {
                    region: 'paris',
                },
            });
            const currentValue = watch('region');

            return (
                <form onSubmit={handleSubmit(onSubmit)}>
                    <button type="submit">submit</button>

                    <div style={{ width: '300px' }}>
                        <Controller
                            name="region"
                            control={control}
                            render={({ field }) => <Combobox id="combobox-wrapper" items={flatItems} {...field} />}
                        />
                    </div>
                    <div data-cy="watched">{currentValue}</div>
                </form>
            );
        };

        mount(<Component />);

        cy.get('[data-cy="watched"]').should('have.text', 'paris');
        cy.get('#combobox-wrapper').should('have.value', 'Париж');
        cy.get('#combobox-wrapper').click();
        cy.get('[id$="lyon"]').click();
        cy.get('[data-cy="watched"]').should('have.text', 'lyon');
        cy.get('#combobox-wrapper').should('have.value', 'Лион');
        cy.contains('button', 'submit').click();
        cy.get('@onSubmit').should('have.been.calledWith', {
            region: 'lyon',
        });
    });

    it('Controller: multiple', () => {
        const onSubmit = cy.stub().as('onSubmit');

        const Component = () => {
            const { control, handleSubmit, watch } = useForm<{ region: string[] }>({
                defaultValues: {
                    region: ['paris'],
                },
            });
            const currentValue = watch('region');

            return (
                <form onSubmit={handleSubmit(onSubmit)}>
                    <button type="submit">submit</button>

                    <div style={{ width: '300px' }}>
                        <Controller
                            name="region"
                            control={control}
                            render={({ field }) => (
                                <Combobox multiple id="combobox-wrapper" items={flatItems} {...field} />
                            )}
                        />
                    </div>
                    <div data-cy="watched">{currentValue.join()}</div>
                </form>
            );
        };

        mount(<Component />);

        cy.get('[data-cy="watched"]').should('have.text', 'paris');
        cy.get('.chips-wrapper').contains('Париж').should('exist');
        cy.get('#combobox-wrapper').click();
        cy.get('[id$="lyon"]').click();
        cy.get('[data-cy="watched"]').should('have.text', 'paris,lyon');
        cy.get('.chips-wrapper').contains('Париж').should('exist');
        cy.get('.chips-wrapper').contains('Лион').should('exist');
        cy.contains('button', 'submit').click();
        cy.get('@onSubmit').should('have.been.calledWith', {
            region: ['paris', 'lyon'],
        });
    });
});
