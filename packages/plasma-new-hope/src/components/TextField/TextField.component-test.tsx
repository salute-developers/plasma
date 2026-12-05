import React, { useRef, useState } from 'react';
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
import { IconPlasma, IconEye } from 'override/_Icon';

import type { TextFieldProps } from './TextField.types';

const componentExists = hasComponent('TextField');
const describeFn = getDescribeFN('TextField');
const itSkip = skipForPackages(['plasma-b2c', 'plasma-web']);

const componentProps = {
    placeholder: 'Placeholder',
    value: 'Value',
    label: 'Label',
    labelPlacement: 'outer' as TextFieldProps['labelPlacement'],
    leftHelper: 'Helper text',
    rightHelper: 'Right helper',
    contentLeft: <IconPlasma color="inherit" size="s" />,
    contentRight: <IconEye color="inherit" size="s" />,
};

getBaseVisualTests({
    component: 'TextField',
    componentProps,
    configPropsForMatrix: ['view', 'size'],
    packagesForSkip: ['plasma-b2c', 'plasma-web'],
});

getBaseVisualTests({
    component: 'TextField',
    componentProps: {
        ...componentProps,
        appearance: 'clear',
        hasDivider: true,
    },
    propsForName: ['appearance=clear', 'hasDivider=true'],
    configPropsForMatrix: ['view', 'size'],
    packagesForSkip: ['plasma-b2c', 'plasma-web', 'sdds-os', 'sdds-scan', 'sdds-platform-ai'],
});

describeFn('TextField', () => {
    const TextField = componentExists ? getComponent<TextFieldProps>('TextField') : () => null;

    function Demo({ maxLength }) {
        const [value, setValue] = useState('');

        return (
            <TextField
                maxLength={maxLength}
                placeholder="Placeholder"
                onChange={(e) => {
                    setValue(e.target.value);
                }}
                value={value}
                leftHelper="Helper text"
            />
        );
    }

    it('maxLength', () => {
        mount(<Demo maxLength={10} />);

        cy.get('input').type('More then ten symbols');

        cy.matchImageSnapshot();
    });

    it('focused', () => {
        mount(<TextField value="Value" placeholder="Placeholder" leftHelper="Helper text" />);

        cy.get('input:first').focus();
        cy.matchImageSnapshot();
    });

    it('disabled', () => {
        mount(<TextField value="Value" placeholder="Placeholder" leftHelper="Helper text" disabled />);

        cy.matchImageSnapshot();
    });

    it('readOnly', () => {
        mount(<TextField value="Value" placeholder="Placeholder" leftHelper="Helper text" readOnly />);

        cy.matchImageSnapshot();
    });

    it('content', () => {
        mount(
            <>
                <TextField
                    value="Value"
                    placeholder="Placeholder"
                    leftHelper="Helper text"
                    contentLeft={<IconPlasma color="inherit" size="s" />}
                />
                <PadMe />
                <TextField
                    value="Value"
                    placeholder="Placeholder"
                    leftHelper="Helper text"
                    contentLeft={<IconPlasma color="inherit" size="s" />}
                    contentRight={<IconEye color="inherit" size="s" />}
                />
                <PadMe />
                <TextField
                    value="Value"
                    placeholder="Placeholder"
                    leftHelper="Helper text"
                    contentRight={<IconEye color="inherit" size="s" />}
                />
            </>,
        );

        cy.matchImageSnapshot();
    });

    it('defaultValue', () => {
        mount(<TextField defaultValue="Default value" placeholder="Placeholder" leftHelper="Helper text" />);

        cy.matchImageSnapshot();
    });

    itSkip('textBefore,textAfter', () => {
        mount(
            <>
                <TextField
                    id="focused"
                    value="Outer"
                    placeholder="Placeholder"
                    label="Label"
                    labelPlacement="outer"
                    textBefore="_"
                    textAfter="%"
                />
            </>,
        );

        cy.get('#focused').focus();

        cy.matchImageSnapshot();
    });

    it('enumerationType:chip, _chipView, _chipValidator', () => {
        cy.viewport(500, 778);

        mount(
            <>
                <TextField
                    label="Label"
                    enumerationType="chip"
                    chips={['Value 1', 'Value 2']}
                    placeholder="Placeholder"
                    leftHelper="Helper text"
                />
                <PadMe />
                <TextField
                    label="Label"
                    value="place values"
                    enumerationType="chip"
                    chips={['Value 1', 'Value 2']}
                    placeholder="Placeholder"
                    leftHelper="Helper text"
                />
                <PadMe />
                <TextField
                    label="Label"
                    enumerationType="chip"
                    chips={['Value 1', 'Value 2', 'Value 3']}
                    placeholder="Placeholder"
                    leftHelper="Helper text"
                    chipView="warning"
                    chipValidator={(value) => (value === 'Value 1' ? { view: 'negative' } : {})}
                />
                <PadMe />
            </>,
        );

        cy.matchImageSnapshot();
    });

    it('required attribute', () => {
        mount(
            <>
                <TextField id="required" value="Value" placeholder="Placeholder" label="Title" required />
                <TextField id="falseRequired" value="Value" placeholder="Placeholder" label="Title" required={false} />
                <TextField id="notRequired" value="Value" placeholder="Placeholder" label="Title" />
            </>,
        );

        cy.get('#required').should('have.attr', 'required');
        cy.get('#falseRequired').should('not.have.attr', 'required');
        cy.get('#notRequired').should('not.have.attr', 'required');
    });

    it('required with chips', () => {
        mount(<TextField enumerationType="chip" id="textfield" placeholder="Placeholder" label="Title" required />);

        cy.get('#textfield').should('have.attr', 'required');
        cy.get('#textfield').type('some value{enter}');
        cy.get('#textfield').should('not.have.attr', 'required');
        cy.get('#textfield').type('{backspace}');
        cy.get('#textfield').should('have.attr', 'required');
    });

    it('chipType', () => {
        mount(
            <TextField
                label="Label"
                enumerationType="chip"
                chips={['Value 1', 'Value 2']}
                chipType="text"
                placeholder="Placeholder"
                leftHelper="Helper text"
            />,
        );

        cy.matchImageSnapshot();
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
                        <TextField
                            value="Value"
                            placeholder="Placeholder"
                            label="Title"
                            hintText="Подсказка к полю"
                            hintTrigger="click"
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

    it('hint: renders in the default container without hintPortal', () => {
        mount(
            <div data-cy="text-field">
                <TextField hintText="Подсказка" hintTrigger="click" />
            </div>,
        );

        cy.get('[data-cy="text-field"] .popover-wrapper').click();
        cy.get('[data-cy="text-field"] .popover-root').should('exist');
    });

    it('hint: renders in the container specified by hintPortal id', () => {
        mount(
            <>
                <div id="hint-portal" />
                <div data-cy="text-field">
                    <TextField hintText="Подсказка" hintTrigger="click" hintPortal="hint-portal" />
                </div>
            </>,
        );

        cy.get('[data-cy="text-field"] .popover-wrapper').click();
        cy.get('#hint-portal .popover-root').should('exist');
    });

    it('hint: renders in the container specified by hintPortal ref', () => {
        const Component = () => {
            const portalRef = useRef<HTMLDivElement>(null);

            return (
                <>
                    <div ref={portalRef} data-cy="hint-portal" />
                    <div data-cy="text-field">
                        <TextField hintText="Подсказка" hintTrigger="click" hintPortal={portalRef} />
                    </div>
                </>
            );
        };

        mount(<Component />);

        cy.get('[data-cy="text-field"] .popover-wrapper').click();
        cy.get('[data-cy="hint-portal"] .popover-root').should('exist');
    });

    it('keyboard navigation: chips', () => {
        mount(<TextField placeholder="Placeholder" enumerationType="chip" leftHelper="Helper text" />);

        cy.get('body').tab();

        cy.get('input').type('Hello,{enter} Plasma!{enter} Have fun{enter}');

        cy.get('.has-chips').find('button').should('have.length', 3);

        cy.get('input').type('{leftarrow}');
        cy.get('.has-chips').find('button').eq(2).should('be.focused');

        cy.focused()
            .trigger('keydown', { key: 'ArrowLeft' })
            .trigger('keydown', { key: 'ArrowLeft' })
            .trigger('keydown', { key: 'ArrowLeft' });
        cy.get('.has-chips').find('button').eq(0).should('be.focused');

        cy.focused()
            .trigger('keydown', { key: 'ArrowRight' })
            .trigger('keydown', { key: 'ArrowRight' })
            .trigger('keydown', { key: 'ArrowRight' });
        cy.get('input').should('be.focused');

        cy.focused().trigger('keydown', { key: 'Backspace' });
        cy.get('.has-chips').find('button').should('have.length', 2);

        cy.focused().trigger('keydown', { key: 'ArrowLeft' }).trigger('keydown', { key: 'ArrowLeft' });
        cy.get('.has-chips').find('button').eq(0).should('be.focused');

        cy.focused().trigger('keydown', { key: 'Backspace' });
        cy.get('.has-chips').find('button').should('have.length', 1);

        cy.get('input').focus().type('Hello!!!');

        cy.focused().type('{backspace}{backspace}{backspace}');
        cy.get('input').should('have.value', 'Hello');

        cy.matchImageSnapshot();
    });

    // TODO(unit-tests): passes the edited value when typing
    it('prop: onChange', () => {
        const onChange = cy.stub().as('onChange');

        mount(<TextField placeholder="Placeholder" onChange={onChange} />);

        cy.get('input').type('t');

        cy.get('@onChange').should('have.been.calledOnce');
        cy.get('@onChange').its('firstCall.args.0.target.value').should('eq', 't');
    });

    itSkip('click targets: only field and label focus the input', () => {
        const onLinkClick = cy.stub().as('onLinkClick');

        mount(
            <TextField
                label="Field label"
                labelPlacement="outer"
                titleCaption="Title caption"
                leftHelper={
                    <a href="#instructions" onClick={onLinkClick}>
                        Instructions
                    </a>
                }
                hintText="Field hint"
                hintTargetIcon={<span data-testid="hint-icon">?</span>}
            />,
        );

        cy.contains('Title caption').click();
        cy.get('input').should('not.be.focused');
        cy.contains('Instructions').click();
        cy.get('@onLinkClick').should('have.been.calledOnce');
        cy.get('input').should('not.be.focused');
        cy.get('[data-testid="hint-icon"]').click();
        cy.get('input').should('not.be.focused');

        cy.contains('label', 'Field label').click();
        cy.get('input').should('be.focused');
    });

    // TODO(unit-tests): forwards the input click event
    it('prop: onClick', () => {
        const onClick = cy.stub().as('onClick');

        mount(<TextField placeholder="Placeholder" onClick={onClick} />);

        cy.get('input').click();

        cy.get('@onClick').should('have.been.calledOnce');
        cy.get('@onClick').its('firstCall.args.0.type').should('eq', 'click');
    });

    it('truncate placeholder', () => {
        mount(
            <div style={{ width: '6rem' }}>
                <TextField label="Label" leftHelper="Helper text" placeholder="Placeholder very long" />
            </div>,
        );

        cy.matchImageSnapshot();
    });

    it('scroll: non-focused input has ellipsis class and shows truncated text', () => {
        mount(
            <div style={{ width: '200px' }}>
                <TextField
                    id="scroll-ellipsis"
                    value="Very long text that definitely overflows the input field width"
                    placeholder="Placeholder"
                />
            </div>,
        );

        cy.get('#scroll-ellipsis').should('have.class', 'textfield-input-text-ellipsis');
        cy.get('#scroll-ellipsis').should(($input) => {
            expect($input[0].scrollLeft).to.equal(0);
        });

        cy.matchImageSnapshot();
    });

    it('scroll: focused input removes ellipsis class', () => {
        mount(
            <div style={{ width: '200px' }}>
                <TextField
                    id="scroll-focus"
                    value="Very long text that definitely overflows the input field width"
                    placeholder="Placeholder"
                />
            </div>,
        );

        cy.get('#scroll-focus').should('have.class', 'textfield-input-text-ellipsis');

        cy.get('#scroll-focus').focus();

        cy.get('#scroll-focus').should('not.have.class', 'textfield-input-text-ellipsis');

        cy.matchImageSnapshot();
    });

    it('scroll: scrollLeft resets to 0 after blur', () => {
        mount(
            <div style={{ width: '200px' }}>
                <TextField id="scroll-blur" placeholder="Placeholder" />
            </div>,
        );

        cy.get('#scroll-blur')
            .focus()
            .type('Very long text that will definitely scroll the input content beyond visible width');

        cy.get('#scroll-blur').blur();

        cy.get('#scroll-blur').should(($input) => {
            expect($input[0].scrollLeft).to.equal(0);
        });

        cy.matchImageSnapshot();
    });

    it('scroll: programmatic scrollLeft change is reset when input is not focused', () => {
        mount(
            <div style={{ width: '200px' }}>
                <TextField
                    id="scroll-programmatic"
                    value="Very long text that definitely overflows the input field width"
                    placeholder="Placeholder"
                />
            </div>,
        );

        cy.get('#scroll-programmatic').then(($input) => {
            const inputEl = $input[0] as HTMLInputElement;
            inputEl.scrollLeft = 100;
            inputEl.dispatchEvent(new Event('scroll', { bubbles: true }));
        });

        cy.get('#scroll-programmatic').should(($input) => {
            expect($input[0].scrollLeft).to.equal(0);
        });
    });

    itSkip('_runtimeProps: labelPlacement задаёт поведение подписи независимо от size', () => {
        mount(
            <>
                <TextField
                    id="xs-inner"
                    size="xs"
                    labelPlacement="inner"
                    label="Без канала"
                    placeholder="Placeholder"
                />
                <PadMe />
                <TextField
                    id="xs-inner-runtime"
                    size="xs"
                    labelPlacement="inner"
                    _runtimeProps={{ labelPlacement: 'inner' }}
                    label="Канал inner"
                    placeholder="Placeholder"
                />
                <PadMe />
                <TextField
                    id="outer-none-runtime"
                    labelPlacement="outer"
                    _runtimeProps={{ labelPlacement: 'none' }}
                    label="Канал none"
                    placeholder="Placeholder"
                />
            </>,
        );

        // Без канала поведение прежнее: на xs внутренней подписи нет.
        cy.get('label[for="xs-inner"]').should('not.exist');
        cy.get('label[for="xs-inner-runtime"]').should('be.visible').and('have.text', 'Канал inner');
        cy.get('label[for="outer-none-runtime"]').should('not.exist');
    });
});
