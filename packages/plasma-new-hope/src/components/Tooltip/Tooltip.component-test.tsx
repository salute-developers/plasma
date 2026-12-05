import React from 'react';
import { mount, getComponent, getDescribeFN, hasComponent } from '@salutejs/plasma-cy-utils';

import type { IconButtonProps } from '../IconButton';

import type { TooltipProps } from './Tooltip.types';

const componentExists = hasComponent('Tooltip');
const iconButtonExists = hasComponent('IconButton');
const buttonExists = hasComponent('Button');
const describeFn = getDescribeFN('Tooltip');

const tooltipText = 'Tooltip text';

const scrollContainerStyle = { height: 200, overflow: 'auto' as const };
const scrollContentStyle = { height: 500 };

describeFn('Tooltip', () => {
    const Tooltip = componentExists ? getComponent<TooltipProps>('Tooltip') : () => null;
    const IconButton = iconButtonExists ? getComponent<IconButtonProps>('IconButton') : () => null;
    const Button = buttonExists ? getComponent('Button') : (props: any) => <button type="button" {...props} />;

    it('does not open on focus restored after page visibility changes', () => {
        cy.window().then((window) => {
            cy.stub(window, 'matchMedia').returns({ matches: false } as MediaQueryList);
        });

        mount(
            <Tooltip
                target={<IconButton aria-label="Target">Icon</IconButton>}
                text="Tooltip text"
                trigger="hover"
                mouseLeaveDelay={0}
            />,
        );

        cy.get('button').focus().should('be.focused');
        cy.contains('Tooltip text').should('be.visible');

        cy.get('button').trigger('mouseout', { force: true });
        cy.contains('Tooltip text').should('not.be.visible');

        cy.document().then((document) => {
            Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' });
            document.dispatchEvent(new Event('visibilitychange'));

            Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' });
            document.dispatchEvent(new Event('visibilitychange'));
        });

        cy.get('button').trigger('focusin').should('be.focused');
        cy.contains('Tooltip text').should('not.be.visible');
    });

    // TODO(unit-tests): tests/Tooltip.test.tsx —
    // "Tooltip > onDismiss > reports the esc reason once and waits for the parent to close".
    it('reports onDismiss with esc reason', () => {
        const onDismiss = cy.stub().as('onDismiss');

        mount(<Tooltip target={<Button>Target</Button>} text={tooltipText} opened onDismiss={onDismiss} />);

        cy.contains(tooltipText).should('be.visible');
        cy.get('body').type('{esc}');
        cy.get('@onDismiss').should('have.been.calledWith', 'esc');
    });

    // TODO(unit-tests): tests/Tooltip.test.tsx — "Tooltip > onDismiss > does not report Escape when closed".
    it('does not report esc when tooltip is closed', () => {
        const onDismiss = cy.stub().as('onDismiss');

        mount(<Tooltip target={<Button>Target</Button>} text={tooltipText} onDismiss={onDismiss} />);

        cy.contains(tooltipText).should('not.be.visible');
        cy.get('body').type('{esc}');
        cy.get('@onDismiss').should('not.have.been.called');
    });

    const ScrollTooltip = (props: Omit<TooltipProps, 'target' | 'text' | 'closeOnScroll'>) => (
        <div className="scroll-container" style={scrollContainerStyle}>
            <div style={scrollContentStyle}>
                <Tooltip {...props} target={<Button>Target</Button>} text={tooltipText} closeOnScroll />
            </div>
        </div>
    );

    it('closeOnScroll: closes tooltip and reports onDismiss with scroll reason', () => {
        const onDismiss = cy.stub().as('onDismiss');

        const Demo = () => {
            const [opened, setOpened] = React.useState(true);

            return (
                <ScrollTooltip
                    opened={opened}
                    onDismiss={(reason) => {
                        onDismiss(reason);
                        setOpened(false);
                    }}
                />
            );
        };

        mount(<Demo />);

        cy.contains(tooltipText).should('be.visible');

        cy.get('.scroll-container').scrollTo(0, 100);

        cy.get('@onDismiss').should('have.been.calledWith', 'scroll');
        cy.contains(tooltipText).should('not.be.visible');
    });

    (['isOpen', 'isVisible'] as const).forEach((prop) => {
        it(`closeOnScroll: reports scroll for deprecated ${prop}`, () => {
            const onDismiss = cy.stub().as('onDismiss');

            mount(<ScrollTooltip {...{ [prop]: true }} onDismiss={onDismiss} />);

            cy.contains(tooltipText).should('be.visible');
            cy.get('.scroll-container').scrollTo(0, 100);
            cy.get('@onDismiss').should('have.been.calledOnceWith', 'scroll');
            cy.contains(tooltipText).should('be.visible');
        });
    });

    it('closeOnScroll: does not close when scroll shift is below threshold', () => {
        const onDismiss = cy.stub().as('onDismiss');

        mount(<ScrollTooltip opened onDismiss={onDismiss} />);

        cy.contains(tooltipText).should('be.visible');

        cy.get('.scroll-container').scrollTo(0, 3);

        cy.get('@onDismiss').should('not.have.been.called');
        cy.contains(tooltipText).should('be.visible');

        cy.get('.scroll-container').scrollTo(0, 10);

        // В режиме opened тултип только сообщает о прокрутке:
        // скрытие остаётся на ответственности внешнего управления.
        cy.get('@onDismiss').should('have.been.calledOnceWith', 'scroll');
        cy.contains(tooltipText).should('be.visible');

        cy.get('.scroll-container').scrollTo(0, 80);
        cy.get('@onDismiss').should('have.been.calledOnce');
    });

    it('closeOnScroll: ignores scroll of foreign block', () => {
        const onDismiss = cy.stub().as('onDismiss');

        mount(
            <>
                <div className="foreign-container" style={scrollContainerStyle}>
                    <div style={scrollContentStyle} />
                </div>
                <Tooltip
                    target={<Button>Target</Button>}
                    text={tooltipText}
                    opened
                    closeOnScroll
                    onDismiss={onDismiss}
                />
            </>,
        );

        cy.contains(tooltipText).should('be.visible');

        cy.get('.foreign-container').scrollTo(0, 100);

        cy.get('@onDismiss').should('not.have.been.called');
        cy.contains(tooltipText).should('be.visible');
    });

    it('closeOnScroll: reports scroll after the target ref receives its node', () => {
        const onDismiss = cy.stub().as('onDismiss');

        const Demo = () => {
            const anchorRef = React.useRef<HTMLDivElement>(null);
            const [tick, setTick] = React.useState(0);

            React.useEffect(() => {
                setTick(1);
            }, []);

            return (
                <div className="scroll-container" style={scrollContainerStyle}>
                    <div style={scrollContentStyle}>
                        <div ref={anchorRef}>Anchor {tick}</div>
                        <Tooltip target={anchorRef} text={tooltipText} opened closeOnScroll onDismiss={onDismiss} />
                    </div>
                </div>
            );
        };

        mount(<Demo />);

        cy.contains(tooltipText).should('be.visible');
        cy.get('.scroll-container').scrollTo(0, 100);
        cy.get('@onDismiss').should('have.been.calledOnceWith', 'scroll');
    });

    it('closeOnScroll: closes immediately on scroll without hide delay', () => {
        mount(<ScrollTooltip trigger="hover" mouseLeaveDelay={5000} />);

        cy.get('button').first().trigger('mouseover', { force: true });
        cy.contains(tooltipText).should('be.visible');

        cy.get('.scroll-container').scrollTo(0, 100);

        cy.contains(tooltipText).should('not.be.visible');
    });
});
