import React from 'react';
import {
    mount,
    getComponent,
    getDescribeFN,
    hasComponent,
    getBaseVisualTests,
    skipForPackages,
    PadMe,
} from '@salutejs/plasma-cy-utils';
// @ts-ignore
import { IconPlasma } from 'override/_Icon';
import styled from 'styled-components';

import { expectTimeItemsAtTop } from '../../../../../cypress/support/assertions';
import type { ModalProps } from '../Modal/Modal.types';

import type { TimePickerProps } from './TimePicker.types';

const componentExists = hasComponent('TimePicker');
const componentModalExists = hasComponent('Modal');
const componentPopupProviderExists = hasComponent('PopupProvider');
const describeFn = getDescribeFN('TimePicker');
const itSkip = skipForPackages(['plasma-b2c', 'plasma-web', 'sdds-dfa', 'sdds-netology']);
const itSkipHint = skipForPackages(['plasma-b2c', 'plasma-web', 'sdds-cs']);
const longHintText = 'Текст подсказки Текст подсказкиТекст подсказки Текст подсказки';
const itSkipClear = skipForPackages([
    'plasma-b2c',
    'plasma-giga',
    'plasma-homeds',
    'plasma-web',
    'sdds-bizcom',
    'sdds-cs',
    'sdds-dfa',
    'sdds-insol',
    'sdds-netology',
    'sdds-os',
    'sdds-platform-ai',
    'sdds-sbcom',
    'sdds-scan',
    'sdds-serv',
]);

const openTimePicker = () => {
    cy.viewport(580, 800);
    cy.get('input').first().click();
};

const deleteWithoutKeyDown = (cursorPosition: number, inputType = 'deleteContentBackward') => {
    cy.get('input')
        .first()
        .then(($input) => {
            const input = $input[0] as HTMLInputElement;
            const inputWindow = input.ownerDocument.defaultView;
            const valueSetter = inputWindow
                ? Object.getOwnPropertyDescriptor(inputWindow.HTMLInputElement.prototype, 'value')?.set
                : undefined;

            if (!inputWindow || !valueSetter) {
                throw new Error('Native input APIs are not available');
            }

            const deletionIndex = inputType === 'deleteContentForward' ? cursorPosition : cursorPosition - 1;
            valueSetter.call(input, input.value.slice(0, deletionIndex) + input.value.slice(deletionIndex + 1));
            input.setSelectionRange(deletionIndex, deletionIndex);
            input.dispatchEvent(new inputWindow.InputEvent('input', { bubbles: true, inputType }));
        });
};

getBaseVisualTests({
    component: 'TimePicker',
    componentProps: {
        value: '00:00:00',
        columnsQuantity: 3,
    },
    configPropsForMatrix: ['view', 'size'],
    actionBeforeSnapshot: openTimePicker,
});

const Content = styled.div`
    background: var(--surface-solid-card);
    box-shadow: var(--shadow-down-soft-s);
    padding: 1rem;
    box-sizing: border-box;
`;

describeFn('TimePicker', () => {
    const TimePicker = componentExists ? getComponent<TimePickerProps>('TimePicker') : () => null;
    const Modal = componentModalExists ? getComponent<ModalProps>('Modal') : () => null;
    const PopupProvider = componentPopupProviderExists ? getComponent('PopupProvider') : () => null;

    it('with seconds', () => {
        mount(<TimePicker columnsQuantity={3} value="00:00:00" />);

        cy.matchImageSnapshot();
    });

    it('label, leftHelper, placeholder, titleCaption', () => {
        mount(
            <TimePicker
                label="Лейбл"
                leftHelper="Подсказка к полю"
                placeholder="00:00:00"
                titleCaption="Подпись к полю"
            />,
        );

        cy.matchImageSnapshot();
    });

    it('contentLeft, contentRight', () => {
        mount(
            <TimePicker
                contentLeft={<IconPlasma size="s" />}
                contentRight={<IconPlasma size="s" />}
                value="00:00:00"
            />,
        );

        cy.matchImageSnapshot();
    });

    it('disableFlip', () => {
        cy.viewport(400, 400);

        mount(
            <div style={{ width: '300px' }}>
                <TimePicker placeholder="Placeholder" placement="right" disableFlip />
            </div>,
        );

        cy.get('input').first().click();

        cy.matchImageSnapshot();
    });

    it('dropdownWidth=35rem, dropdownHeight=10rem', () => {
        cy.viewport(580, 300);
        mount(<TimePicker dropdownWidth="35rem" dropdownHeight="10rem" />);

        cy.get('input').first().click();

        cy.matchImageSnapshot();
    });

    it('readOnly', () => {
        mount(<TimePicker value="00:00:00" readonly />);

        cy.matchImageSnapshot();
    });

    it('disabled', () => {
        mount(<TimePicker value="00:00:00" disabled />);

        cy.matchImageSnapshot();
    });

    it('input time', () => {
        cy.viewport(580, 900);
        mount(<TimePicker />);

        cy.get('input').first().click().type('1430');
        cy.get('input').first().should('have.value', '14:30');

        cy.get('[data-column][data-active="true"]').should(expectTimeItemsAtTop);

        cy.matchImageSnapshot();
    });

    it('adds delimiters after completed sections, hasTimeFormat', () => {
        const onChange = cy.stub().as('onChange');
        mount(<TimePicker columnsQuantity={3} hasTimeFormat onChange={onChange} />);

        cy.get('input').first().type('1').should('have.value', '1');
        cy.get('input').first().type('2').should('have.value', '12:');
        cy.get('@onChange')
            .its('lastCall.args.1')
            .should('deep.equal', {
                value: '00:',
                timeValues: { hour: 0, minute: null, second: null },
            });

        cy.get('input').first().type('3').should('have.value', '12:3');
        cy.get('input').first().type('0').should('have.value', '12:30:');
        cy.get('input').first().type('45').should('have.value', '12:30:45');
    });

    it('omits the delimiter after the last section, hasTimeFormat', () => {
        mount(<TimePicker hasTimeFormat />);

        cy.get('input').first().type('12').should('have.value', '12:');
        cy.get('input').first().type('30').should('have.value', '12:30');
    });

    it('adds delimiters after padded sections, hasTimeFormat', () => {
        mount(<TimePicker columnsQuantity={3} hasTimeFormat />);

        cy.get('input').first().type('9').should('have.value', '09:');
        cy.get('input').first().type('7').should('have.value', '09:07:');
        cy.get('input').first().type('8').should('have.value', '09:07:08');
    });

    it('deletes digits across automatic delimiters, hasTimeFormat', () => {
        mount(<TimePicker columnsQuantity={3} hasTimeFormat />);

        cy.get('input').first().type('1230').should('have.value', '12:30:');
        cy.get('input').first().type('{backspace}').should('have.value', '12:3');
        cy.get('input').first().type('{backspace}').should('have.value', '12:');
        cy.get('input').first().type('{backspace}').should('have.value', '1');
        cy.get('input').first().type('{backspace}').should('have.value', '');

        cy.get('input').first().type('1230').should('have.value', '12:30:');
        cy.get('input').first().type('{home}{rightarrow}{rightarrow}{del}').should('have.value', '12:0');
        cy.get('input').first().clear().should('have.value', '');
    });

    [false, true].forEach((hasTimeFormat) => {
        [false, true].forEach((controlled) => {
            describe(`deletion: hasTimeFormat=${hasTimeFormat}, controlled=${controlled}`, () => {
                const TestCase = ({ onChange }: Pick<TimePickerProps, 'onChange'>) => {
                    const [value, setValue] = React.useState('');

                    return (
                        <TimePicker
                            columnsQuantity={3}
                            hasTimeFormat={hasTimeFormat}
                            value={controlled ? value : undefined}
                            onChange={(event, nextValue) => {
                                setValue(nextValue.value ?? '');
                                onChange?.(event, nextValue);
                            }}
                        />
                    );
                };

                it('deletes a trailing delimiter without keydown', () => {
                    mount(<TestCase />);
                    cy.get('input').first().type('12').should('have.value', '12:');

                    deleteWithoutKeyDown(3);
                    cy.get('input').first().should('have.value', '1').should('have.prop', 'selectionStart', 1);
                    deleteWithoutKeyDown(1);
                    cy.get('input').first().should('have.value', '');

                    cy.get('input').first().type('1234').should('have.value', '12:34:');
                    deleteWithoutKeyDown(6);
                    cy.get('input').first().should('have.value', '12:3').should('have.prop', 'selectionStart', 4);
                });

                it('preserves other sections when deleting without keydown', () => {
                    const onChange = cy.stub().as('onChange');
                    mount(<TestCase onChange={onChange} />);
                    cy.get('input').first().type('123456').should('have.value', '12:34:56');

                    deleteWithoutKeyDown(3);
                    cy.get('input').first().should('have.value', '1:34:56').should('have.prop', 'selectionStart', 1);
                    cy.get('@onChange')
                        .its('lastCall.args.1.timeValues')
                        .should('deep.equal', { hour: 1, minute: 34, second: 56 });

                    deleteWithoutKeyDown(1);
                    cy.get('input').first().should('have.value', ':34:56').should('have.prop', 'selectionStart', 0);
                    cy.get('@onChange')
                        .its('lastCall.args.1')
                        .should('deep.equal', { value: ':34:56', timeValues: { hour: null, minute: 34, second: 56 } });
                    // Курсор возвращается на место в следующем кадре: без паузы WebKit вводит символ в конец.
                    cy.get('input').first().type('01', { delay: 100 }).should('have.value', '01:34:56');

                    deleteWithoutKeyDown(5, 'deleteContentForward');
                    cy.get('input').first().should('have.value', '01:34:06');
                    cy.get('@onChange')
                        .its('lastCall.args.1.timeValues')
                        .should('deep.equal', { hour: 1, minute: 34, second: 6 });
                });

                it('preserves section boundaries with Backspace and Delete', () => {
                    const onChange = cy.stub().as('onChange');
                    mount(<TestCase onChange={onChange} />);
                    cy.get('input').first().type('123456').should('have.value', '12:34:56');
                    cy.get('input').first().type('{home}{rightarrow}{rightarrow}{rightarrow}{backspace}');
                    cy.get('input').first().should('have.value', '1:34:56').should('have.prop', 'selectionStart', 1);
                    cy.get('@onChange')
                        .its('lastCall.args.1.timeValues')
                        .should('deep.equal', { hour: 1, minute: 34, second: 56 });

                    cy.get('input').first().type('2').should('have.value', '12:34:56');
                    cy.get('input').first().type('{home}{rightarrow}{rightarrow}{del}');
                    cy.get('input').first().should('have.value', '12:4:56');
                    cy.get('@onChange')
                        .its('lastCall.args.1.timeValues')
                        .should('deep.equal', { hour: hasTimeFormat ? 0 : 12, minute: 4, second: 56 });
                });
            });
        });
    });

    it('select time from popover', () => {
        cy.viewport(580, 900);
        mount(<TimePicker />);

        cy.get('input').first().click();
        cy.contains('14').click();

        cy.get('[data-column][data-active="true"]').should(expectTimeItemsAtTop);

        cy.matchImageSnapshot();
    });

    it('min and max', () => {
        cy.viewport(580, 900);
        mount(<TimePicker value="15:00:00" columnsQuantity={3} min="12:00:00" max="18:00:00" />);

        cy.get('input').first().click();

        cy.get('[data-column][data-active="true"]').should(expectTimeItemsAtTop);

        cy.matchImageSnapshot();
    });

    it('min: disabled hour has aria-disabled and is not selectable', () => {
        cy.viewport(580, 900);
        mount(<TimePicker columnsQuantity={3} min="14:00:00" />);

        cy.get('input').first().click();

        cy.get('[data-value="10"][data-column="hours"]').first().should('have.attr', 'aria-disabled', 'true');
        cy.get('[data-value="10"][data-column="hours"]').first().click();
        cy.get('input').first().should('not.have.value', '10:00:00');
    });

    itSkipHint('with hint', () => {
        const cases = [
            { labelPlacement: 'outer' },
            { labelPlacement: 'inner' },
            { labelPlacement: 'inner', hintTargetPlacement: 'inner' },
        ] as const;

        mount(
            <>
                {cases.map((props) => (
                    <div style={{ margin: '0 3rem' }}>
                        <TimePicker
                            placeholder="Placeholder"
                            label="Title"
                            hintText="Подсказка к полю"
                            hintTrigger="click"
                            hintSize="s"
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

    itSkip('TimePicker inside Modal: popover opens below (TimePicker at top of viewport)', () => {
        cy.viewport(580, 400);

        mount(
            <PopupProvider>
                <Modal opened placement="top">
                    <Content>
                        <TimePicker usePortal dropdownHeight="250px" zIndex="9999" />
                    </Content>
                </Modal>
            </PopupProvider>,
        );

        cy.get('input').first().click();

        cy.matchImageSnapshot();
    });

    itSkip('TimePicker inside Modal: popover opens above (TimePicker at bottom of viewport)', () => {
        cy.viewport(580, 400);

        mount(
            <PopupProvider>
                <div
                    style={{
                        width: '580px',
                        height: '400px',
                    }}
                />
                <Modal opened placement="bottom">
                    <Content>
                        <TimePicker usePortal dropdownHeight="250px" zIndex="9999" />
                    </Content>
                </Modal>
            </PopupProvider>,
        );

        cy.get('input').first().click();

        cy.matchImageSnapshot();
    });

    itSkipClear('appearance=clear, hasClearDivider', () => {
        mount(
            <>
                <TimePicker appearance="clear" value="00:00:00" label="Лейбл" leftHelper="Подсказка к полю" />
                <PadMe />
                <TimePicker
                    appearance="clear"
                    hasClearDivider
                    value="00:00:00"
                    label="Лейбл"
                    leftHelper="Подсказка к полю"
                />
            </>,
        );

        cy.matchImageSnapshot();
    });

    itSkipClear('appearance=clear, contentLeft, contentRight', () => {
        mount(
            <>
                <TimePicker appearance="clear" value="00:00:00" contentLeft={<IconPlasma size="s" />} />
                <PadMe />
                <TimePicker
                    appearance="clear"
                    hasClearDivider
                    value="00:00:00"
                    contentRight={<IconPlasma size="s" />}
                />
                <PadMe />
                <TimePicker
                    appearance="clear"
                    value="00:00:00"
                    contentLeft={<IconPlasma size="s" />}
                    contentRight={<IconPlasma size="s" />}
                />
            </>,
        );

        cy.matchImageSnapshot();
    });

    itSkipClear('appearance=clear, valueError, valueSuccess', () => {
        mount(
            <>
                <TimePicker appearance="clear" hasClearDivider value="00:00:00" valueError leftHelper="Ошибка" />
                <PadMe />
                <TimePicker appearance="clear" hasClearDivider value="00:00:00" valueSuccess leftHelper="Успех" />
            </>,
        );

        cy.matchImageSnapshot();
    });

    it('renders minutes with multiplicity 5', () => {
        cy.viewport(580, 900);
        mount(<TimePicker value="00:00" multiplicityMinutes={5} />);

        cy.get('input').first().click();

        cy.get('[data-column][data-active="true"]').should(expectTimeItemsAtTop);

        cy.matchImageSnapshot();
    });

    it('renders minutes with multiplicity 15', () => {
        cy.viewport(580, 900);
        mount(<TimePicker value="00:15" multiplicityMinutes={15} />);

        cy.get('input').first().click();

        cy.get('[data-column][data-active="true"]').should(expectTimeItemsAtTop);

        cy.matchImageSnapshot();
    });

    it('renders seconds with multiplicity 20', () => {
        cy.viewport(580, 900);
        mount(<TimePicker value="00:00:00" columnsQuantity={3} multiplicitySeconds={20} />);

        cy.get('input').first().click();

        cy.get('[data-column][data-active="true"]').should(expectTimeItemsAtTop);

        cy.matchImageSnapshot();
    });

    it('rounds value to multiplicity 5', () => {
        cy.viewport(580, 900);
        mount(<TimePicker value="00:14" multiplicityMinutes={5} />);

        cy.get('input').first().click();

        cy.get('[data-column][data-active="true"]').should(expectTimeItemsAtTop);

        cy.matchImageSnapshot();
    });

    it('min: hour 12 is not disabled when min="12:05:05" (12:59:59 satisfies min)', () => {
        cy.viewport(580, 900);
        mount(<TimePicker columnsQuantity={3} min="12:05:05" />);

        cy.get('input').first().click();

        cy.get('[data-value="12"][data-column="hours"]').first().should('have.attr', 'aria-disabled', 'false');
    });

    it('min: hours before min boundary are disabled when min="12:05:05"', () => {
        cy.viewport(580, 900);
        mount(<TimePicker columnsQuantity={3} min="12:05:05" />);

        cy.get('input').first().click();

        cy.get('[data-value="11"][data-column="hours"]').first().should('have.attr', 'aria-disabled', 'true');
        cy.get('[data-value="00"][data-column="hours"]').first().should('have.attr', 'aria-disabled', 'true');
    });

    it('min: clicking hour 12 auto-clamps minutes and seconds to min boundary', () => {
        cy.viewport(580, 900);
        mount(<TimePicker columnsQuantity={3} min="12:05:05" />);

        cy.get('input').first().click();
        cy.get('[data-value="12"][data-column="hours"]').first().click();

        cy.get('input').first().should('have.value', '12:05:05');
    });

    it('min: clicking hour above min does not change minutes and seconds', () => {
        cy.viewport(580, 900);
        mount(<TimePicker columnsQuantity={3} min="12:05:05" value="13:10:20" />);

        cy.get('input').first().click();
        cy.get('[data-value="13"][data-column="hours"]').first().click();

        cy.get('input').first().should('have.value', '13:10:20');
    });

    it('min with multiplicityMinutes: clicking hour 12 clamps minutes to nearest multiple above min', () => {
        cy.viewport(580, 900);
        // min.mm=3, multiplicityMinutes=5 → ceil(3/5)*5 = 5
        mount(<TimePicker columnsQuantity={3} min="12:03:00" multiplicityMinutes={5} />);

        cy.get('input').first().click();
        cy.get('[data-value="12"][data-column="hours"]').first().click();

        cy.get('input').first().should('have.value', '12:05:00');
    });

    it('min with multiplicitySeconds: clicking minute 05 clamps seconds to nearest multiple above min', () => {
        cy.viewport(580, 900);

        // min.ss=5, multiplicitySeconds=10 → ceil(5/10)*10 = 10
        const TestCase = () => {
            const [value, setValue] = React.useState('12:00:00');
            return (
                <TimePicker
                    columnsQuantity={3}
                    min="12:05:05"
                    multiplicitySeconds={10}
                    value={value}
                    onChange={(ev: unknown) => setValue((ev as { value?: string })?.value ?? '')}
                />
            );
        };
        mount(<TestCase />);

        cy.get('input').first().click();
        cy.get('[data-value="05"][data-column="minutes"]').first().click();

        cy.get('input').first().should('have.value', '12:05:10');
    });

    it('min: clicking minute auto-clamps seconds to min boundary', () => {
        cy.viewport(580, 900);

        const TestCase = () => {
            const [value, setValue] = React.useState('12:00:00');
            return (
                <TimePicker
                    columnsQuantity={3}
                    min="12:05:05"
                    value={value}
                    onChange={(ev: unknown) => setValue((ev as { value?: string })?.value ?? '')}
                />
            );
        };
        mount(<TestCase />);

        cy.get('input').first().click();
        cy.get('[data-value="05"][data-column="minutes"]').first().click();

        cy.get('input').first().should('have.value', '12:05:05');
    });

    it('max: clicking hour clamps minutes when minutes exceed max boundary', () => {
        cy.viewport(580, 900);

        // click minute 30 first (uncontrolled) → "00:30:00", then hour 12 triggers clamp
        // mm=30 > max.mm=25 → floor(25/1)*1=25; recalc 12:25:00 < max → ss stays 0
        mount(<TimePicker columnsQuantity={3} max="12:25:30" />);

        cy.get('input').first().click();
        cy.get('[data-value="30"][data-column="minutes"]').first().click();
        cy.get('[data-value="12"][data-column="hours"]').first().click();

        cy.get('input').first().should('have.value', '12:25:00');
    });

    it('max: clicking hour clamps seconds when minutes match max boundary', () => {
        cy.viewport(580, 900);

        // build state mm=25,ss=35 via clicks, then click hour 12 → ss clamped to floor(30/1)*1=30
        mount(<TimePicker columnsQuantity={3} max="12:25:30" />);

        cy.get('input').first().click();
        cy.get('[data-value="35"][data-column="seconds"]').first().click();
        cy.get('[data-value="25"][data-column="minutes"]').first().click();
        cy.get('[data-value="12"][data-column="hours"]').first().click();

        cy.get('input').first().should('have.value', '12:25:30');
    });

    it('max with multiplicityMinutes: clicking hour clamps minutes to nearest multiple below max', () => {
        cy.viewport(580, 900);

        // click minute 30 first (uncontrolled) → "00:30:00", then hour 12 triggers clamp
        // max.mm=27, multiplicityMinutes=5 → floor(27/5)*5=25
        mount(<TimePicker columnsQuantity={3} max="12:27:00" multiplicityMinutes={5} />);

        cy.get('input').first().click();
        cy.get('[data-value="30"][data-column="minutes"]').first().click();
        cy.get('[data-value="12"][data-column="hours"]').first().click();

        cy.get('input').first().should('have.value', '12:25:00');
    });

    it('multiplicityMinutes: arrow keys walk the minutes column by the configured step', () => {
        cy.viewport(580, 900);
        mount(<TimePicker multiplicityMinutes={15} value="13:00" />);

        cy.get('input').first().click();

        cy.get('[data-column="minutes"][data-value="00"]').first().focus().trigger('keydown', { key: 'ArrowDown' });
        cy.get('[data-column="minutes"][data-value="15"]').first().should('be.focused');

        cy.get('[data-column="minutes"][data-value="15"]').first().trigger('keydown', { key: 'ArrowUp' });
        cy.get('[data-column="minutes"][data-value="00"]').first().should('be.focused');
    });

    it('min without seconds: hour 12 is not disabled when min="12:05"', () => {
        cy.viewport(580, 900);
        mount(<TimePicker min="12:05" />);

        cy.get('input').first().click();

        cy.get('[data-value="12"][data-column="hours"]').first().should('have.attr', 'aria-disabled', 'false');
        cy.get('[data-value="11"][data-column="hours"]').first().should('have.attr', 'aria-disabled', 'true');
    });

    it('min without seconds: clicking hour 12 clamps minutes to min boundary', () => {
        cy.viewport(580, 900);
        mount(<TimePicker min="12:05" />);

        cy.get('input').first().click();
        cy.get('[data-value="12"][data-column="hours"]').first().click();

        cy.get('input').first().should('have.value', '12:05');
    });

    // TODO(unit-tests): reports opening and closing without changing the selected time
    it('prop: onToggle', () => {
        cy.viewport(580, 800);

        const onToggle = cy.stub().as('onToggle');

        mount(<TimePicker value="00:00" onToggle={onToggle} />);

        cy.get('input').first().click();
        cy.get('@onToggle').should('have.been.calledOnce');
        cy.get('@onToggle').should('have.been.calledWith', true);

        cy.get('body').click(0, 0);
        cy.get('@onToggle').should('have.been.calledTwice');
        cy.get('@onToggle').should('have.been.calledWith', false);
    });

    it('prop: onChange', () => {
        cy.viewport(580, 800);

        const onChange = cy.stub().as('onChange');

        mount(<TimePicker value="00:00" onChange={onChange} />);

        cy.get('input').first().clear().type('1230');

        cy.get('@onChange').should('have.been.called');
        cy.get('@onChange').its('lastCall.args.1').should('have.property', 'value');
        cy.get('@onChange').its('lastCall.args.1').should('have.property', 'timeValues');
    });

    it('hasTimeFormat: shows a 24-hour value in 12-hour format', () => {
        cy.viewport(580, 900);

        mount(
            <>
                <TimePicker hasTimeFormat value="13:30" />
                <TimePicker hasTimeFormat value="00:00" />
                <TimePicker hasTimeFormat value="12:00" />
            </>,
        );

        cy.get('input').eq(0).should('have.value', '01:30');
        cy.get('input').eq(0).parent().should('have.text', 'PM');
        cy.get('input').eq(1).should('have.value', '12:00');
        cy.get('input').eq(1).parent().should('have.text', 'AM');
        cy.get('input').eq(2).should('have.value', '12:00');
        cy.get('input').eq(2).parent().should('have.text', 'PM');
    });

    // TODO(unit-tests): reports a 24-hour value for digits entered in 12-hour mode
    it('hasTimeFormat: turns typed digits into a 12-hour time and a 24-hour value', () => {
        cy.viewport(580, 900);

        const onChange = cy.stub().as('onChange');

        mount(<TimePicker hasTimeFormat onChange={onChange} />);

        cy.get('input').first().click().type('1230');

        cy.get('input').first().should('have.value', '12:30');
        cy.get('input').first().parent().should('have.text', 'AM');
        cy.get('@onChange').its('lastCall.args.1.value').should('eq', '00:30');

        // 13–23 — однозначно 24-часовой час: переводится в 12-часовой и сам задаёт PM
        cy.get('input').first().clear().type('1440');

        cy.get('input').first().should('have.value', '02:40');
        cy.get('input').first().parent().should('have.text', 'PM');
        cy.get('@onChange').its('lastCall.args.1.value').should('eq', '14:40');
    });

    it('hasTimeFormat: switches the meridiem from the dropdown', () => {
        cy.viewport(580, 900);
        const onChange = cy.stub().as('onChange');
        mount(<TimePicker hasTimeFormat onChange={onChange} />);

        cy.get('input').first().click().type('0130');
        cy.get('[data-column="meridiem"][data-value="PM"]').first().click();

        cy.get('input').first().should('have.value', '01:30');
        cy.get('input').first().parent().should('have.text', 'PM');
        cy.get('@onChange')
            .its('lastCall.args.1')
            .should('deep.equal', {
                value: '13:30',
                timeValues: { hour: 13, minute: 30, second: undefined },
            });
    });

    it('hasTimeFormat: keeps midnight hours in the dropdown payload', () => {
        const onChange = cy.stub().as('onChange');
        mount(<TimePicker hasTimeFormat value="12:30" onChange={onChange} />);

        cy.get('input').first().click();
        cy.get('[data-column="meridiem"][data-value="AM"]').first().click();

        cy.get('@onChange')
            .its('lastCall.args.1')
            .should('deep.equal', {
                value: '00:30',
                timeValues: { hour: 0, minute: 30, second: undefined },
            });
    });

    it('hasTimeFormat: controlled value follows dropdown changes', () => {
        const ControlledTimePicker = () => {
            const [value, setValue] = React.useState('01:30');

            return (
                <TimePicker hasTimeFormat value={value} onChange={(_, nextValue) => setValue(nextValue.value ?? '')} />
            );
        };

        mount(<ControlledTimePicker />);
        cy.get('input').first().click();
        cy.get('[data-column="meridiem"][data-value="PM"]').first().click();

        cy.get('input').first().should('have.value', '01:30');
        cy.get('input').first().parent().should('have.text', 'PM');
        cy.get('[data-column="hours"][data-value="02"]').first().click();
        cy.get('input').first().should('have.value', '02:30');
    });

    it('hasTimeFormat: keeps a leading zero editable without completing the hour', () => {
        const onChange = cy.stub().as('onChange');
        mount(<TimePicker hasTimeFormat onChange={onChange} />);

        cy.get('input').first().type('0');

        cy.get('input').first().should('have.value', '0');
        cy.get('@onChange')
            .its('lastCall.args.1')
            .should('deep.equal', {
                value: '0',
                timeValues: { hour: null, minute: null, second: null },
            });
        cy.get('input').first().type('1');
        cy.get('input').first().should('have.value', '01:');
        cy.get('@onChange').its('lastCall.args.1.value').should('eq', '01:');
    });

    it('hasTimeFormat: keeps a leading zero editable in controlled mode', () => {
        const ControlledTimePicker = () => {
            const [value, setValue] = React.useState('');

            return (
                <TimePicker hasTimeFormat value={value} onChange={(_, nextValue) => setValue(nextValue.value ?? '')} />
            );
        };

        mount(<ControlledTimePicker />);
        cy.get('input').first().type('0');
        cy.get('input').first().should('have.value', '0');
        cy.get('input').first().type('1');
        cy.get('input').first().should('have.value', '01:');
        cy.get('input').first().type('30').should('have.value', '01:30');
    });

    it('hasTimeFormat: disables the meridiem cut off by min', () => {
        cy.viewport(580, 900);
        mount(<TimePicker hasTimeFormat columnsQuantity={3} value="13:00:00" min="12:00:00" />);

        cy.get('input').first().click();

        cy.get('[data-column="meridiem"]').should('have.length', 2);
        cy.get('[data-column="meridiem"][data-value="AM"]').should('have.attr', 'aria-disabled', 'true');
        cy.get('[data-column="meridiem"][data-value="PM"]').should('have.attr', 'aria-disabled', 'false');
    });

    it('hasTimeFormat: dropdown with the meridiem column', () => {
        cy.viewport(580, 900);
        mount(<TimePicker hasTimeFormat columnsQuantity={3} value="13:30:45" />);

        cy.get('input').first().click();

        cy.get('[data-column][data-active="true"]').should(expectTimeItemsAtTop);

        cy.matchImageSnapshot();
    });

    itSkipHint('long hint above open list', () => {
        mount(
            <div style={{ width: 360 }}>
                <TimePicker
                    label="Label"
                    hintText={longHintText}
                    hintTrigger="hover"
                    hintWidth="10rem"
                    hintPlacement="bottom"
                />
            </div>,
        );

        cy.get('input').first().click();
        cy.get('.sdds-core-time-picker-grid-root').should('be.visible');
        cy.get('.popover-target svg').trigger('mouseover');
        cy.contains(longHintText).should('be.visible');
        cy.get('.sdds-core-time-picker-grid-root').should('be.visible');
        cy.matchImageSnapshot();
    });
});
