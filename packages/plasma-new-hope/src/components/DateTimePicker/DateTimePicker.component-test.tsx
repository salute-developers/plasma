import React, { useState } from 'react';
import {
    mount,
    getComponent,
    getDescribeFN,
    hasComponent,
    getBaseVisualTests,
    PadMe,
    skipForPackages,
} from '@salutejs/plasma-cy-utils';
// @ts-ignore
import { IconPlasma } from 'override/_Icon';

import { expectTimeItemsAtTop } from '../../../../../cypress/support/assertions';

import type { DateTimePickerProps } from './DateTimePicker.types';

const componentExists = hasComponent('DateTimePicker');
const componentButtonExists = hasComponent('Button');
const describeFn = getDescribeFN('DateTimePicker');
const itSkip = skipForPackages(['plasma-b2c', 'plasma-web']);
const itSkipLongHint = skipForPackages(['plasma-b2c', 'plasma-web', 'sdds-cs']);
const longHintText = 'Текст подсказки Текст подсказкиТекст подсказки Текст подсказки';
const itSkipClear = skipForPackages([
    'sdds-cs',
    'sdds-dfa',
    'sdds-insol',
    'sdds-netology',
    'sdds-platform-ai',
    'sdds-sbcom',
    'sdds-scan',
]);

const openDateTimePicker = () => {
    cy.viewport(750, 700);
    cy.get('input').first().click();
};

const assertPopoverFillsAvailableHeight = () =>
    cy.get('.popover-root').should(($popover) => {
        const popoverWindow = $popover[0].ownerDocument.defaultView;
        const popoverRect = $popover[0].getBoundingClientRect();

        expect(popoverRect.bottom).to.be.closeTo(popoverWindow?.innerHeight ?? 0, 1);
    });

getBaseVisualTests({
    component: 'DateTimePicker',
    componentProps: {
        defaultDate: new Date(2023, 5, 14, 0, 0, 0),
    },
    configPropsForMatrix: ['view', 'size'],
    actionBeforeSnapshot: openDateTimePicker,
});

describeFn('DateTimePicker', () => {
    const DateTimePicker = componentExists ? getComponent<DateTimePickerProps>('DateTimePicker') : () => null;
    const Button = componentButtonExists ? getComponent('Button') : (props: any) => <button type="button" {...props} />;

    type DateTimePickerDemoProps = {
        enableContentLeft?: boolean;
        enableContentRight?: boolean;
        size?: string;
        onToggle?: (isOpen: boolean, event: any) => void;
        [key: string]: any;
    };

    const Demo = ({ enableContentLeft, enableContentRight, onToggle, ...rest }: DateTimePickerDemoProps) => {
        const [isOpen, setIsOpen] = useState(false);

        const iconSize = rest.size === 'xs' ? 'xs' : 's';

        return (
            <DateTimePicker
                opened={isOpen}
                contentLeft={enableContentLeft ? <IconPlasma size={iconSize} /> : undefined}
                contentRight={enableContentRight ? <IconPlasma size={iconSize} /> : undefined}
                onToggle={(is: boolean, e: any) => {
                    setIsOpen(is);
                    onToggle?.(is, e);
                }}
                {...rest}
            />
        );
    };

    const ControlledDemo = () => {
        const [date, setDate] = useState<string | Date | null | undefined>();

        return (
            <>
                <div>
                    <Button onClick={() => setDate(new Date(2024, 9, 15))}>Set date</Button>
                    <Button className="reset-btn" onClick={() => setDate('')}>
                        Reset date
                    </Button>
                    <Button className="reset-null-btn" onClick={() => setDate(null)}>
                        Reset date null
                    </Button>
                </div>
                <DateTimePicker
                    value={date}
                    view="default"
                    min={new Date(2024, 1, 1)}
                    max={new Date(2024, 11, 29)}
                    lang="ru"
                    dateFormat="MM/DD/YYYY"
                    maskWithFormat
                />
            </>
        );
    };

    it('default', () => {
        cy.viewport(750, 700);
        mount(
            <>
                <Demo defaultDate={new Date(2023, 5, 14, 0, 0, 0)} />
                <PadMe />
                <Demo id="demo" defaultDate={new Date(2023, 5, 14, 0, 0, 0)} />
            </>,
        );

        cy.get('#demo').first().click();

        cy.matchImageSnapshot();
    });

    it('stretch', () => {
        cy.viewport(750, 700);
        mount(
            <Demo
                defaultDate={new Date(2023, 5, 14, 0, 0, 0)}
                calendarContainerWidth={0}
                calendarContainerHeight={0}
                stretched
            />,
        );

        cy.get('input').first().click();

        assertPopoverFillsAvailableHeight();
        cy.matchImageSnapshot();

        cy.viewport(750, 600);
        assertPopoverFillsAvailableHeight();
    });

    it('custom calendar size has priority over stretched', () => {
        cy.viewport(750, 700);
        mount(
            <Demo
                defaultDate={new Date(2023, 5, 14, 0, 0, 0)}
                calendarContainerWidth="30rem"
                calendarContainerHeight="25rem"
                stretched
            />,
        );

        cy.get('input').first().click();
        cy.get('.popover-root').should(($popover) => {
            const popoverRect = $popover[0].getBoundingClientRect();

            expect(popoverRect.width).to.be.closeTo(480, 1);
            expect(popoverRect.height).to.be.closeTo(400, 1);
        });
    });

    it('defaultDate, enableContentLeft, enableContentRight', () => {
        cy.viewport(750, 700);
        mount(<Demo defaultDate={new Date(2023, 5, 14)} enableContentLeft enableContentRight />);

        cy.get('input').first().click();
        cy.matchImageSnapshot();
    });

    it('renderFromDate', () => {
        cy.viewport(750, 700);
        mount(<Demo renderFromDate={new Date(2023, 5, 14, 0, 0, 0)} />);

        cy.get('input').first().click();

        cy.matchImageSnapshot();
    });

    it('valueError, valueSuccess', () => {
        mount(
            <>
                <Demo valueError defaultDate={new Date(2023, 5, 14, 0, 0, 0)} />
                <PadMe />
                <Demo valueSuccess defaultDate={new Date(2023, 5, 14, 0, 0, 0)} />
            </>,
        );

        cy.matchImageSnapshot();
    });

    it('label, leftHelper, placeholder, titleCaption', () => {
        cy.viewport(750, 700);
        mount(
            <>
                <Demo
                    label="Лейбл"
                    leftHelper="Подсказка к полю"
                    placeholder="Выберите дату"
                    titleCaption="Подсказка к полю сверху справа"
                />
                <PadMe />
                <Demo
                    id="demo"
                    label="Лейбл"
                    leftHelper="Подсказка к полю"
                    placeholder="Выберите дату"
                    defaultDate={new Date(2023, 5, 14, 0, 0, 0)}
                />
            </>,
        );

        cy.get('#demo').click();

        cy.matchImageSnapshot();
    });

    it('inner label', () => {
        mount(
            <>
                <Demo label="Лейбл" labelPlacement="inner" leftHelper="Подсказка к полю" placeholder="Выберите дату" />
                <PadMe />
                <Demo label="Лейбл" labelPlacement="inner" leftHelper="Подсказка к полю" placeholder="Выберите дату" />
                <PadMe />
                <Demo
                    label="Лейбл"
                    labelPlacement="inner"
                    leftHelper="Подсказка к полю"
                    placeholder="Выберите дату"
                    defaultDate={new Date(2023, 5, 14, 0, 0, 0)}
                />
            </>,
        );

        cy.matchImageSnapshot();
    });

    it('dateFormat', () => {
        mount(
            <>
                <Demo defaultDate={new Date(2023, 5, 14)} dateFormat="MM/DD/YYYY" enableContentLeft />
                <PadMe />
                <Demo defaultDate={new Date(2023, 5, 14)} dateFormat="MM.DD.YYYY" enableContentRight />
                <PadMe />
                <Demo
                    defaultDate={new Date(2023, 5, 14)}
                    dateFormat="YYYY-MM-DD"
                    enableContentLeft
                    enableContentRight
                />
            </>,
        );

        cy.matchImageSnapshot();
    });

    it('timeFormat', () => {
        mount(
            <>
                <Demo defaultDate={new Date(2023, 5, 14, 1, 2, 3)} timeFormat="HH:mm:ss" enableContentLeft />
                <PadMe />
                <Demo defaultDate={new Date(2023, 5, 14, 1, 2, 3)} timeFormat="HH mm" enableContentRight />
                <PadMe />
                <Demo
                    defaultDate={new Date(2023, 5, 14, 1, 2, 3)}
                    timeFormat="HH/mm/ss"
                    enableContentLeft
                    enableContentRight
                />
            </>,
        );

        cy.matchImageSnapshot();
    });

    it('disabled, readOnly', () => {
        mount(
            <>
                <Demo label="Лейбл" leftHelper="Подсказка к полю" defaultDate={new Date(2023, 5, 14)} disabled />
                <PadMe />
                <Demo label="Лейбл" leftHelper="Подсказка к полю" defaultDate={new Date(2023, 5, 14)} readOnly />
            </>,
        );

        cy.matchImageSnapshot();
    });

    it('placement', () => {
        cy.viewport(850, 700);

        mount(
            <>
                <div style={{ height: '600px' }} />
                <Demo placement={['top', 'bottom']} defaultDate={new Date(2023, 5, 14)} />
            </>,
        );

        cy.get('input').first().click();
        cy.matchImageSnapshot({
            failureThreshold: 0.02,
            failureThresholdType: 'percent',
        });
    });

    itSkip('with hint', () => {
        const cases = [
            { labelPlacement: 'outer' },
            { labelPlacement: 'inner' },
            { labelPlacement: 'inner', hintTargetPlacement: 'inner' },
        ] as const;

        mount(
            <>
                {cases.map((props) => (
                    <div style={{ margin: '0 3rem' }}>
                        <DateTimePicker
                            placeholder="Placeholder"
                            label="Title"
                            hintText="Подсказка к полю"
                            hintTrigger="click"
                            renderFromDate={new Date(2026, 3, 1)}
                            {...props}
                        />
                        <PadMe />
                    </div>
                ))}
            </>,
        );

        cy.get('.popover-wrapper').first().click();

        cy.matchImageSnapshot();
    });

    it('required', () => {
        cy.viewport(500, 599);

        mount(
            <div style={{ padding: '1rem' }}>
                <Demo required hasRequiredIndicator label="Лейбл" />
                <PadMe />
                <Demo required hasRequiredIndicator requiredPlacement="left" label="Лейбл" />
                <PadMe />
                <Demo required hasRequiredIndicator />
                <PadMe />
                <Demo required hasRequiredIndicator requiredPlacement="left" />
            </div>,
        );

        cy.matchImageSnapshot();
    });

    it('onToggle, outside click', () => {
        mount(
            <>
                <span id="outer">outer text</span>
                <Demo
                    defaultDate={new Date(2023, 5, 14)}
                    onToggle={(isOpen: boolean, event: any) => {
                        expect(isOpen).to.be.oneOf([true, false]);
                        expect(event.type).to.eq('click');
                    }}
                />
            </>,
        );

        cy.get('input').first().click();
        cy.get('#outer').click();
    });

    it('input date', () => {
        cy.viewport(750, 700);
        mount(<Demo enableContentRight />);

        cy.get('input').first().click().type('14.06.2023');
        cy.get('.popover-root').should('be.visible');
        cy.pressKey('Enter');

        cy.matchImageSnapshot();
    });

    it('custom quarter names', () => {
        cy.viewport(750, 700);
        const quarterNames = ['Первый квартал', 'Второй квартал', 'Третий квартал', 'Четвертый квартал'];
        const onCommitDate = cy.stub().as('onCommitDate');

        mount(
            <Demo
                type="Quarters"
                quarterNames={quarterNames}
                renderFromDate={new Date(2023, 0, 1)}
                onCommitDate={onCommitDate}
            />,
        );

        cy.get('input').first().click();
        quarterNames.forEach((quarterName) => {
            cy.contains('[role="gridcell"]', quarterName).should('be.visible');
        });

        cy.get('input').first().type('14.06.2023 05:06:07');
        cy.get('@onCommitDate').its('lastCall.args.1.quarterInfo.name').should('equal', quarterNames[1]);
    });

    it('input date from calendar', () => {
        cy.viewport(750, 700);
        mount(
            <Demo
                label="Лейбл"
                leftHelper="Подсказка к полю"
                placeholder="Выберите дату"
                defaultDate={new Date(2023, 5, 14)}
                renderFromDate={new Date(2023, 5, 1)}
                closeAfterDateSelect={false}
            />,
        );

        cy.get('input').first().click().clear();
        cy.get('body').click();
        cy.get('input').first().click();
        cy.get('body').find('[data-day="16"][data-month-index="5"]').first().click();
        cy.matchImageSnapshot();
    });

    it('input masked date', () => {
        cy.viewport(750, 700);
        mount(<Demo dateFormat="MM/DD/YYYY" maskWithFormat enableContentRight />);

        cy.get('input').first().click().type('06');
        cy.get('.popover-root').should('be.visible');
        cy.get('input').first().should('have.value', '06/');
        cy.get('input').first().type('14');
        cy.get('input').first().should('have.value', '06/14/');
        cy.get('input').first().type('{backspace}');
        cy.get('input').first().should('have.value', '06/1');
        cy.get('input').first().type('42023');

        cy.matchImageSnapshot();
    });

    it('input date and time', () => {
        cy.viewport(750, 700);
        mount(<Demo maskWithFormat={false} />);

        cy.get('input').first().click().type('14.06.2023 05:06:07');

        cy.get('body').find('[data-active="true"]').last().should('be.visible');
        cy.get('[data-column][data-active="true"]').should(expectTimeItemsAtTop);
        cy.matchImageSnapshot();
    });

    it('select date and time', () => {
        cy.viewport(750, 700);
        mount(<Demo defaultDate={new Date(2024, 5, 14)} renderFromDate={new Date(2024, 5, 1)} />);

        cy.get('input').first().click().clear();
        cy.get('body').click();
        cy.get('input').first().click();
        cy.get('body').find('[data-day="16"][data-month-index="5"]').first().click();
        cy.get('body').find('[data-value="05"][data-column="hours"]').first().click();
        cy.get('body').find('[data-value="06"][data-column="minutes"]').first().click();
        cy.get('body').find('[data-value="07"][data-column="seconds"]').first().click();

        cy.get('body').find('[data-active="true"]').last().should('be.visible');
        cy.get('[data-column][data-active="true"]').should(expectTimeItemsAtTop);
        cy.matchImageSnapshot();
    });

    it('min with time: disabled hours on min date', () => {
        cy.viewport(750, 700);
        mount(
            <Demo
                renderFromDate={new Date(2024, 1, 1)}
                min={new Date(2024, 1, 1, 12, 0, 0)}
                max={new Date(2024, 1, 28)}
                includeEdgeDates
            />,
        );

        cy.get('input').first().click();
        cy.get('body').find('[data-day="1"][data-month-index="1"]').first().click();

        cy.get('[data-column][data-active="true"]').should(expectTimeItemsAtTop);

        cy.matchImageSnapshot();
    });

    it('max with time: disabled hours on max date', () => {
        cy.viewport(750, 700);
        mount(
            <Demo
                renderFromDate={new Date(2024, 1, 1)}
                min={new Date(2024, 1, 1)}
                max={new Date(2024, 1, 28, 16, 0, 0)}
                includeEdgeDates
            />,
        );

        cy.get('input').first().click();
        cy.get('body').find('[data-day="28"][data-month-index="1"]').first().click();

        cy.get('[data-column][data-active="true"]').should(expectTimeItemsAtTop);

        cy.matchImageSnapshot();
    });

    it('min with time: disabled hour is not selectable on min date', () => {
        cy.viewport(750, 700);
        mount(<Demo renderFromDate={new Date(2024, 1, 1)} min={new Date(2024, 1, 1, 14, 0, 0)} includeEdgeDates />);

        cy.get('input').first().click();
        cy.get('body').find('[data-day="1"][data-month-index="1"]').first().click();

        cy.get('body')
            .find('[data-value="10"][data-column="hours"]')
            .first()
            .should('have.attr', 'aria-disabled', 'true');
        cy.get('body').find('[data-value="10"][data-column="hours"]').first().click();
        cy.get('input').first().should('not.contain.value', ' 10:');
    });

    it('input masked date and time', () => {
        cy.viewport(750, 700);
        mount(<Demo dateFormat="MM.DD.YYYY" timeFormat="HH:mm:ss" maskWithFormat />);

        cy.get('input').first().click().type('06');
        cy.get('.popover-root').should('be.visible');
        cy.get('input').first().should('have.value', '06.');
        cy.get('input').first().type('14');
        cy.get('input').first().should('have.value', '06.14.');
        cy.get('input').first().type('{backspace}');
        cy.get('input').first().should('have.value', '06.1');
        cy.get('input').first().type('42023');
        cy.get('input').first().should('have.value', '06.14.2023 ');
        cy.get('input').first().type('05');
        cy.get('input').first().should('have.value', '06.14.2023 05:');
        cy.get('input').first().type('06');
        cy.get('input').first().should('have.value', '06.14.2023 05:06:');
        cy.get('input').first().type('07');
        cy.get('input').first().should('have.value', '06.14.2023 05:06:07');

        cy.get('body').find('[data-active="true"]').last().should('be.visible');
        cy.get('[data-column][data-active="true"]').should(expectTimeItemsAtTop);
        cy.matchImageSnapshot();
    });

    it('calendarContainerWidth, calendarContainerHeight', () => {
        cy.viewport(600, 750);

        mount(
            <Demo
                label="Лейбл"
                leftHelper="Подсказка к полю"
                defaultDate={new Date(2023, 5, 14)}
                calendarContainerWidth="35rem"
                calendarContainerHeight="40rem"
            />,
        );

        cy.get('input').first().click();

        cy.get('body').find('[data-active="true"]').last().should('be.visible');
        cy.get('[data-column][data-active="true"]').should(expectTimeItemsAtTop);
        cy.matchImageSnapshot();
    });

    it('controlled datepicker: set date', () => {
        cy.viewport(750, 700);
        mount(<ControlledDemo />);

        cy.get('input').first().click().type('06142024');
        cy.get('.popover-root').should('be.visible');
        cy.get('input').first().should('have.value', '06/14/2024 ');
        cy.get('button').first().click();

        cy.matchImageSnapshot();
    });

    it('controlled datepicker: reset date', () => {
        cy.viewport(750, 700);
        mount(<ControlledDemo />);

        cy.get('input').first().click().type('06142024');
        cy.get('.popover-root').should('be.visible');
        cy.get('input').first().should('have.value', '06/14/2024 ');
        cy.get('button.reset-btn').click();
        cy.get('input').first().click();

        cy.matchImageSnapshot();
    });

    it('controlled datepicker: reset date with null', () => {
        cy.viewport(750, 700);
        mount(<ControlledDemo />);

        cy.get('input').first().click().type('06142024');
        cy.get('.popover-root').should('be.visible');
        cy.get('input').first().should('have.value', '06/14/2024 ');
        cy.get('button.reset-null-btn').click();
        cy.get('input').first().should('have.value', '');
        cy.get('input').first().click();

        cy.matchImageSnapshot();
    });

    it('controlled datepicker: value stays cleared after blur (empty string)', () => {
        cy.viewport(750, 700);
        mount(<ControlledDemo />);

        cy.get('input').first().click().type('06142024');
        cy.get('input').first().should('have.value', '06/14/2024 ');
        cy.get('button.reset-btn').click();
        cy.get('input').first().should('have.value', '');
        cy.get('input').first().click();
        cy.get('body').click(0, 0);
        cy.get('input').first().should('have.value', '');
    });

    it('controlled datepicker: value stays cleared after blur (null)', () => {
        cy.viewport(750, 700);
        mount(<ControlledDemo />);

        cy.get('input').first().click().type('06142024');
        cy.get('input').first().should('have.value', '06/14/2024 ');
        cy.get('button.reset-null-btn').click();
        cy.get('input').first().should('have.value', '');
        cy.get('input').first().click();
        cy.get('body').click(0, 0);
        cy.get('input').first().should('have.value', '');
    });

    itSkipClear('appearance=clear, hasClearDivider', () => {
        mount(
            <>
                <Demo
                    appearance="clear"
                    defaultDate={new Date(2023, 5, 14, 0, 0, 0)}
                    label="Лейбл"
                    leftHelper="Подсказка к полю"
                />
                <PadMe />
                <Demo
                    appearance="clear"
                    hasClearDivider
                    defaultDate={new Date(2023, 5, 14, 0, 0, 0)}
                    label="Лейбл"
                    leftHelper="Подсказка к полю"
                />
            </>,
        );

        cy.get('input').last().click();

        cy.matchImageSnapshot();
    });

    itSkipClear('appearance=clear, contentLeft, contentRight', () => {
        mount(
            <>
                <Demo appearance="clear" defaultDate={new Date(2023, 5, 14, 0, 0, 0)} enableContentLeft />
                <PadMe />
                <Demo
                    appearance="clear"
                    hasClearDivider
                    defaultDate={new Date(2023, 5, 14, 0, 0, 0)}
                    enableContentRight
                />
                <PadMe />
                <Demo
                    appearance="clear"
                    defaultDate={new Date(2023, 5, 14, 0, 0, 0)}
                    enableContentLeft
                    enableContentRight
                />
            </>,
        );

        cy.matchImageSnapshot();
    });

    itSkipClear('appearance=clear, valueError, valueSuccess', () => {
        mount(
            <>
                <Demo
                    appearance="clear"
                    hasClearDivider
                    defaultDate={new Date(2023, 5, 14, 0, 0, 0)}
                    valueError
                    leftHelper="Ошибка"
                />
                <PadMe />
                <Demo
                    appearance="clear"
                    hasClearDivider
                    defaultDate={new Date(2023, 5, 14, 0, 0, 0)}
                    valueSuccess
                    leftHelper="Успех"
                />
            </>,
        );

        cy.matchImageSnapshot();
    });

    it('prop: onToggle', () => {
        cy.viewport(750, 700);

        mount(
            <Demo
                defaultDate={new Date(2023, 5, 14, 0, 0, 0)}
                onToggle={(isOpen, event) => {
                    expect(isOpen).to.be.oneOf([true, false]);
                    expect(event?.type).to.eq('click');
                }}
            />,
        );

        cy.get('input').first().click();
        cy.get('body').click(0, 0);
    });

    // TODO(unit-tests): keeps the input blur commit separate from calendar navigation
    it('prop: onChangeVisibleDate', () => {
        cy.viewport(750, 700);

        const onChangeVisibleDate = cy.stub().as('onChangeVisibleDate');

        mount(<Demo defaultDate={new Date(2023, 5, 14, 0, 0, 0)} onChangeVisibleDate={onChangeVisibleDate} />);

        cy.get('input').first().click();

        // NOTE: cy.click внутри поповера DateTimePicker до кнопки не доходит, поэтому кликаем узел напрямую.
        cy.get('button[aria-label="Следующий месяц"]')
            .first()
            .then(($next) => $next[0].click());

        cy.get('@onChangeVisibleDate').should('have.been.calledWith', new Date(2023, 6));
    });

    it('prop: onChange', () => {
        cy.viewport(750, 700);

        mount(
            <Demo
                onChange={(event) => {
                    expect(event.target).to.have.property('value');
                }}
            />,
        );

        cy.get('input').first().click().type('14062023');
    });

    it('hasTimeFormat: shows the time in 12-hour format and the meridiem in textAfter', () => {
        cy.viewport(750, 700);

        mount(
            <>
                <Demo hasTimeFormat value={new Date(2024, 5, 15, 13, 30, 0)} />
                <Demo hasTimeFormat value={new Date(2024, 5, 15, 0, 15, 0)} />
                <Demo hasTimeFormat value={new Date(2024, 5, 15, 12, 0, 0)} />
            </>,
        );

        cy.get('input').eq(0).should('have.value', '15.06.2024 01:30:00');
        cy.get('input').eq(0).parent().should('have.text', 'PM');
        cy.get('input').eq(1).should('have.value', '15.06.2024 12:15:00');
        cy.get('input').eq(1).parent().should('have.text', 'AM');
        cy.get('input').eq(2).should('have.value', '15.06.2024 12:00:00');
        cy.get('input').eq(2).parent().should('have.text', 'PM');
    });

    // TODO(unit-tests): reports a draft while typing and commits the complete local date and time
    it('hasTimeFormat: typed 24-hour hours set the meridiem and stay 24-hour in callbacks', () => {
        cy.viewport(750, 700);

        const onChangeValue = cy.stub().as('onChangeValue');
        const onCommitDate = cy.stub().as('onCommitDate');

        mount(<Demo hasTimeFormat maskWithFormat onChangeValue={onChangeValue} onCommitDate={onCommitDate} />);

        cy.get('input').first().click().type('15062024173000');

        cy.get('input').first().should('have.value', '15.06.2024 05:30:00');
        cy.get('input').first().parent().should('have.text', 'PM');
        cy.get('@onChangeValue').its('lastCall.args.1').should('eq', '15.06.2024 17:30:00');
        cy.get('@onCommitDate').its('lastCall.args.0').should('eq', '15.06.2024 17:30:00');
    });

    it('hasTimeFormat: dropdown with the meridiem column', () => {
        mount(
            <Demo hasTimeFormat defaultDate={new Date(2024, 5, 15, 13, 30, 0)} renderFromDate={new Date(2024, 5, 1)} />,
        );
        openDateTimePicker();

        cy.get('body').find('[data-active="true"]').last().should('be.visible');
        cy.get('[data-column][data-active="true"]').should(expectTimeItemsAtTop);
        cy.matchImageSnapshot();
    });

    itSkipLongHint('long hint above open calendar', () => {
        cy.viewport(750, 700);

        mount(
            <div style={{ width: 360 }}>
                <DateTimePicker
                    label="Label"
                    renderFromDate={new Date(2026, 3, 1)}
                    hintText={longHintText}
                    hintTrigger="hover"
                    hintWidth="10rem"
                    hintPlacement="bottom"
                />
            </div>,
        );

        cy.get('input').first().click();
        cy.get('.plasma_date-time-picker-root').should('be.visible');
        cy.get('input')
            .first()
            .parents('[data-root]')
            .first()
            .within(() => {
                cy.get('.popover-target svg').trigger('mouseover');
            });
        cy.contains(longHintText).should('be.visible');
        cy.get('.plasma_date-time-picker-root').should('be.visible');
        cy.matchImageSnapshot();
    });
});
