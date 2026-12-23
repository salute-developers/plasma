import React, { useRef } from 'react';
import {
    mount,
    getComponent,
    getDescribeFN,
    hasComponent,
    getBaseVisualTests,
    skipForPackages,
} from '@salutejs/plasma-cy-utils';

import type { AutocompleteProps, SuggestionItemType } from './Autocomplete.types';

const componentExists = hasComponent('Autocomplete');
const describeFn = getDescribeFN('Autocomplete');
const itSkipCs = skipForPackages(['sdds-cs']);

const suggestions = [
    { label: 'Алексей Смирнов' },
    { label: 'Екатерина Иванова' },
    { label: 'Дмитрий Петров' },
    { label: 'Ольга Васильева' },
    { label: 'Сергей Сидоров' },
    { label: 'Мария Кузнецова' },
    { label: 'Андрей Попов' },
    { label: 'Анна Николаева' },
    { label: 'Иван Федоров' },
    { label: 'Наталья Морозова' },
    { label: 'Михаил Павлов' },
    { label: 'Елена Романова' },
    { label: 'Владимир Киселев' },
    { label: 'Татьяна Захарова' },
    { label: 'Николай Семенов' },
    { label: 'Юлия Белова' },
    { label: 'Александр Гусев' },
    { label: 'Оксана Яковлева' },
    { label: 'Игорь Егорова' },
    { label: 'Вера Тихомирова' },
    { label: 'Артем Григорьев' },
    { label: 'Евгения Козлова' },
    { label: 'Максим Лебедев' },
    { label: 'Виктория Калашникова' },
    { label: 'Константин Абрамов' },
    { label: 'Светлана Новикова' },
    { label: 'Юрий Волков' },
    { label: 'Валентина Воробьева' },
    { label: 'Павел Сергеев' },
    { label: 'Людмила Виноградова' },
    { label: 'Антон Соловьев' },
    { label: 'Маргарита Цветкова' },
    { label: 'Роман Трофимов' },
    { label: 'Лариса Зайцева' },
    { label: 'Евгений Никитин' },
    { label: 'Галина Михайлова' },
    { label: 'Владислав Антонов' },
    { label: 'Дарья Филатова' },
    { label: 'Олег Буров' },
    { label: 'Инна Медведева' },
    { label: 'Вячеслав Крылов' },
    { label: 'Тамара Беляева' },
    { label: 'Кирилл Марков' },
    { label: 'Марина Пономарева' },
    { label: 'Борис Захаров' },
    { label: 'Жанна Савельева' },
    { label: 'Федор Жуков' },
    { label: 'Елизавета Логинова' },
    { label: 'Виктор Рыбаков' },
    { label: 'Лилия Макарова' },
];

const autocompleteProps = {
    label: 'Label',
    leftHelper: 'Helper Text',
    value: 'Алексей',
    suggestions,
};

getBaseVisualTests({
    component: 'Autocomplete',
    componentProps: autocompleteProps,
    configPropsForMatrix: ['view', 'size'],
});

getBaseVisualTests({
    component: 'Autocomplete',
    componentProps: {
        ...autocompleteProps,
        appearance: 'clear',
        hasDivider: true,
    },
    propsForName: ['appearance=clear', 'hasDivider=true'],
    configPropsForMatrix: ['view', 'size'],
    packagesForSkip: ['sdds-os', 'sdds-scan', 'sdds-platform-ai', 'sdds-sbcom', 'plasma-homeds'],
});

describeFn('Autocomplete', () => {
    const Autocomplete = componentExists ? getComponent<AutocompleteProps>('Autocomplete') : () => null;

    it('label, leftHelper, placeholder, titleCaption', () => {
        mount(
            <Autocomplete
                label="Лейбл"
                leftHelper="Подсказка к полю"
                placeholder="Начните вводить"
                titleCaption="Подпись к полю"
                suggestions={suggestions}
            />,
        );

        cy.matchImageSnapshot();
    });

    function DemoWithPortal() {
        const portalRef = useRef(null);

        return (
            <div id="parentId" ref={portalRef}>
                <Autocomplete label="Label" leftHelper="Helper Text" suggestions={suggestions} portal={portalRef} />
            </div>
        );
    }

    it('disabled', () => {
        cy.viewport(1000, 300);

        mount(
            <>
                <div style={{ display: 'flex', gap: '50px' }}>
                    <Autocomplete
                        value="Алексей"
                        label="Label"
                        leftHelper="Helper Text"
                        suggestions={suggestions}
                        view="default"
                        disabled
                    />
                    <Autocomplete
                        value="Алексей"
                        label="Label"
                        leftHelper="Helper Text"
                        suggestions={suggestions}
                        view="positive"
                        disabled
                    />
                    <Autocomplete
                        value="Алексей"
                        label="Label"
                        leftHelper="Helper Text"
                        suggestions={suggestions}
                        view="warning"
                        disabled
                    />
                    <Autocomplete
                        value="Алексей"
                        label="Label"
                        leftHelper="Helper Text"
                        suggestions={suggestions}
                        view="negative"
                        disabled
                    />
                </div>
                <div style={{ display: 'flex', gap: '50px' }}>
                    <Autocomplete
                        value="Алексей"
                        label="Label"
                        leftHelper="Helper Text"
                        suggestions={suggestions}
                        view="default"
                        labelPlacement="inner"
                        disabled
                    />
                    <Autocomplete
                        value="Алексей"
                        label="Label"
                        leftHelper="Helper Text"
                        suggestions={suggestions}
                        view="positive"
                        labelPlacement="inner"
                        disabled
                    />
                    <Autocomplete
                        value="Алексей"
                        label="Label"
                        leftHelper="Helper Text"
                        suggestions={suggestions}
                        view="warning"
                        labelPlacement="inner"
                        disabled
                    />
                    <Autocomplete
                        value="Алексей"
                        label="Label"
                        leftHelper="Helper Text"
                        suggestions={suggestions}
                        view="negative"
                        labelPlacement="inner"
                        disabled
                    />
                </div>
            </>,
        );

        cy.matchImageSnapshot();
    });

    it('readOnly', () => {
        cy.viewport(1000, 300);

        mount(
            <>
                <div style={{ display: 'flex', gap: '50px' }}>
                    <Autocomplete
                        value="Алексей"
                        label="Label"
                        leftHelper="Helper Text"
                        suggestions={suggestions}
                        view="default"
                        readOnly
                    />
                    <Autocomplete
                        value="Алексей"
                        label="Label"
                        leftHelper="Helper Text"
                        suggestions={suggestions}
                        view="positive"
                        readOnly
                    />
                    <Autocomplete
                        value="Алексей"
                        label="Label"
                        leftHelper="Helper Text"
                        suggestions={suggestions}
                        view="warning"
                        readOnly
                    />
                    <Autocomplete
                        value="Алексей"
                        label="Label"
                        leftHelper="Helper Text"
                        suggestions={suggestions}
                        view="negative"
                        readOnly
                    />
                </div>
                <div style={{ display: 'flex', gap: '50px' }}>
                    <Autocomplete
                        value="Алексей"
                        label="Label"
                        leftHelper="Helper Text"
                        suggestions={suggestions}
                        view="default"
                        labelPlacement="inner"
                        readOnly
                    />
                    <Autocomplete
                        value="Алексей"
                        label="Label"
                        leftHelper="Helper Text"
                        suggestions={suggestions}
                        view="positive"
                        labelPlacement="inner"
                        readOnly
                    />
                    <Autocomplete
                        value="Алексей"
                        label="Label"
                        leftHelper="Helper Text"
                        suggestions={suggestions}
                        view="warning"
                        labelPlacement="inner"
                        readOnly
                    />
                    <Autocomplete
                        value="Алексей"
                        label="Label"
                        leftHelper="Helper Text"
                        suggestions={suggestions}
                        view="negative"
                        labelPlacement="inner"
                        readOnly
                    />
                </div>
            </>,
        );

        cy.matchImageSnapshot();
    });

    it('listMaxHeight', () => {
        cy.viewport(1000, 500);

        mount(<Autocomplete label="Label" leftHelper="Helper Text" suggestions={suggestions} listMaxHeight="200px" />);

        cy.get('input').click();
        cy.focused().type('ал');
        cy.matchImageSnapshot();
    });

    it('listWidth', () => {
        cy.viewport(1000, 500);

        mount(<Autocomplete label="Label" leftHelper="Helper Text" suggestions={suggestions} listWidth="400px" />);

        cy.get('input').click();
        cy.focused().type('ал');
        cy.matchImageSnapshot();
    });

    // TODO(unit-tests): keeps suggestions closed while typing below the threshold
    it('threshold', () => {
        cy.viewport(1000, 500);

        mount(<Autocomplete label="Label" leftHelper="Helper Text" suggestions={suggestions} threshold={3} />);

        cy.get('input').click();
        cy.focused().type('ал');
        cy.get('ul[role="listbox"]').should('not.exist');
        cy.pressKey('Tab');
        cy.get('input').click();
        cy.focused().type('е');
        cy.get('ul[role="listbox"]').should('be.visible');
    });

    it('closes list on blur', () => {
        const onBlur = cy.stub().as('onBlur');

        cy.viewport(1000, 500);

        mount(
            <Autocomplete
                label="Label"
                leftHelper="Helper Text"
                suggestions={suggestions}
                threshold={0}
                onBlur={onBlur}
            />,
        );

        cy.get('input').click();
        cy.get('ul[role="listbox"]').should('be.visible');
        cy.get('input').blur();
        cy.get('ul[role="listbox"]').should('not.exist');
        cy.get('@onBlur').should('have.been.calledOnce');
    });

    // TODO(unit-tests): returns the clicked suggestion after typing reaches the threshold
    it('selects item by mouse click', () => {
        cy.viewport(1000, 500);

        mount(<Autocomplete label="Label" leftHelper="Helper Text" suggestions={suggestions} />);

        cy.get('input').click();
        cy.focused().type('ал');
        cy.get('ul li').first().click();
        cy.get('ul').should('not.exist');
        cy.get('input').should('have.value', 'Алексей Смирнов');
    });

    it('portal', () => {
        mount(<DemoWithPortal />);

        cy.get('input').click();
        cy.focused().type('алек');

        cy.get('[id=parentId] > div').eq(1).and('have.attr', 'data-floating-ui-portal');
    });

    it('required, requiredPlacement', () => {
        cy.viewport(500, 106);

        mount(
            <div style={{ display: 'flex', gap: '30px' }}>
                <div style={{ width: '200px' }}>
                    <Autocomplete
                        required
                        hasRequiredIndicator
                        label="Label"
                        placeholder="Placeholder"
                        suggestions={suggestions}
                    />
                </div>
                <div style={{ width: '200px' }}>
                    <Autocomplete
                        required
                        hasRequiredIndicator
                        requiredPlacement="left"
                        label="Label"
                        placeholder="Placeholder"
                        suggestions={suggestions}
                    />
                </div>
            </div>,
        );

        cy.matchImageSnapshot();
    });

    it('optional', () => {
        cy.viewport(400, 106);

        mount(
            <div style={{ display: 'flex', gap: '30px' }}>
                <div style={{ width: '300px' }}>
                    <Autocomplete optional label="Label" placeholder="Placeholder" suggestions={suggestions} />
                </div>
            </div>,
        );

        cy.matchImageSnapshot();
    });

    it('beforeList', () => {
        cy.viewport(400, 400);

        mount(
            <div style={{ width: '300px' }}>
                <Autocomplete
                    label="Label"
                    placeholder="Placeholder"
                    suggestions={suggestions}
                    beforeList="Content before list"
                />
            </div>,
        );

        cy.get('input').click();
        cy.focused().type('алексей');
        cy.matchImageSnapshot();
    });

    it('afterList', () => {
        cy.viewport(400, 400);

        mount(
            <div style={{ width: '300px' }}>
                <Autocomplete
                    label="Label"
                    placeholder="Placeholder"
                    suggestions={suggestions}
                    afterList="Content after list"
                />
            </div>,
        );

        cy.get('input').click();
        cy.focused().type('алексей');
        cy.matchImageSnapshot();
    });

    it('beforeList and afterList on scroll', () => {
        cy.viewport(400, 400);

        mount(
            <div style={{ width: '300px' }}>
                <Autocomplete
                    label="Label"
                    placeholder="Placeholder"
                    suggestions={suggestions}
                    threshold={0}
                    listMaxHeight="150px"
                    beforeList="Content before list"
                    afterList="Content after list"
                />
            </div>,
        );

        cy.get('input').click();
        cy.get('[role="listbox"]').scrollTo(0, 50);

        cy.matchImageSnapshot();
    });

    it('renderItem', () => {
        cy.viewport(400, 400);

        mount(
            <div style={{ width: '300px' }}>
                <Autocomplete
                    label="Label"
                    placeholder="Placeholder"
                    suggestions={suggestions}
                    renderItem={(item: SuggestionItemType) => <div>{item.label} render item</div>}
                />
            </div>,
        );

        cy.get('input').click();
        cy.focused().type('алексей');
        cy.matchImageSnapshot();
    });

    it('virtual', () => {
        cy.viewport(400, 600);

        mount(
            <div style={{ width: '300px' }}>
                <Autocomplete label="Label" placeholder="Placeholder" suggestions={suggestions} threshold={0} virtual />
            </div>,
        );

        cy.get('input').click();
        cy.matchImageSnapshot();
    });

    it('virtual dynamic height', () => {
        cy.viewport(400, 600);

        mount(
            <div style={{ width: '300px' }}>
                <Autocomplete label="Label" placeholder="Placeholder" suggestions={suggestions} threshold={0} virtual />
            </div>,
        );

        cy.get('input').click();
        cy.focused().type('алек');
        cy.matchImageSnapshot();
    });

    it('flip', () => {
        cy.viewport(400, 600);

        mount(
            <div style={{ width: '300px' }}>
                <div style={{ height: '400px' }} />
                <Autocomplete label="Label" placeholder="Placeholder" suggestions={suggestions} threshold={0} flip />
            </div>,
        );

        cy.get('input').click();
        cy.matchImageSnapshot();
    });

    it('keyboard interactions', () => {
        cy.viewport(1000, 500);

        mount(<Autocomplete label="Label" leftHelper="Helper Text" suggestions={suggestions} listMaxHeight="300px" />);

        cy.get('input').click();
        cy.focused().type('ал');

        // Arrow Down & End
        cy.pressKey('ArrowDown');
        cy.get('ul').should('be.visible');
        cy.get('ul li').first().should('have.class', 'suggestion-item-is-focused');
        cy.pressKey('ArrowDown');
        cy.get('ul li').first().should('not.have.class', 'suggestion-item-is-focused');
        cy.get('ul li').first().next().should('have.class', 'suggestion-item-is-focused');
        cy.pressKey('End');
        cy.get('ul li').last().should('have.class', 'suggestion-item-is-focused');
        cy.pressKey('ArrowDown');
        cy.get('ul li').last().should('have.class', 'suggestion-item-is-focused');
        cy.pressKey('Tab');

        // Arrow Up & Home
        cy.get('input').click();
        cy.pressKey('ArrowUp');
        cy.get('ul').should('be.visible');
        cy.get('ul li').last().should('have.class', 'suggestion-item-is-focused');
        cy.pressKey('ArrowUp');
        cy.get('ul li').last().prev().should('have.class', 'suggestion-item-is-focused');
        cy.pressKey('Home');
        cy.get('ul li').first().should('have.class', 'suggestion-item-is-focused');
        cy.pressKey('ArrowUp');
        cy.get('ul li').first().should('have.class', 'suggestion-item-is-focused');
        cy.pressKey('Tab');

        // Enter
        cy.get('input').click();
        cy.pressKey('ArrowDown');
        cy.pressKey('Enter');
        cy.get('ul').should('not.exist');
        cy.get('input').should('have.value', 'Алексей Смирнов');
    });

    itSkipCs('long hint above open list', () => {
        mount(
            <div style={{ width: 360 }}>
                <Autocomplete
                    label="Label"
                    suggestions={[
                        { label: 'Алексей Смирнов' },
                        { label: 'Наталья Морозова' },
                        { label: 'Александр Гусев' },
                    ]}
                    hintText="Текст подсказки Текст подсказкиТекст подсказки Текст подсказки"
                    hintTrigger="hover"
                    hintWidth="10rem"
                    hintPlacement="bottom"
                    threshold={0}
                />
            </div>,
        );

        cy.get('input').click();
        cy.get('ul').should('be.visible');
        cy.get('.popover-target svg').trigger('mouseover');
        cy.get('.popover-root').should('be.visible');
        cy.matchImageSnapshot();
    });
});
