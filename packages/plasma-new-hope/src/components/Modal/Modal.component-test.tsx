import React, { useRef, useState } from 'react';
import { mount, getComponent, getDescribeFN, hasComponent, skipForPackages } from '@salutejs/plasma-cy-utils';

import type { ModalProps } from './Modal.types';

const componentName = hasComponent('ModalBase') ? 'ModalBase' : 'Modal';
const providerName = componentName === 'ModalBase' ? 'PopupBaseProvider' : 'PopupProvider';
const componentExists = hasComponent(componentName);
const describeFn = getDescribeFN(componentName);
// TODO(PLASMA-8547): временно отключено для plasma-b2c на время регресса.
// Тест перешёл с Headline3/P1 на H3/BodyM, снимки b2c не обновлены.
const itSkipB2C = skipForPackages(['plasma-b2c']);

const text = `Если после применения правила Лопиталя неопределённость типа 0 / 0 осталась, мнимая единица традиционно
развивает Наибольший Общий Делитель (НОД).`;
const heading = 'Голосовая викторина с Валдисом Пельшем';
const modalStyle = { '--plasma-modal-width': '25rem' } as React.CSSProperties;

describeFn('Modal', () => {
    const getHeadlineComponent = () => {
        if (hasComponent('H3')) {
            return getComponent('H3');
        }
        return 'h3';
    };

    const getTextComponent = () => {
        if (hasComponent('BodyM')) {
            return getComponent('BodyM');
        }
        return 'p';
    };

    const PopupProvider = (hasComponent(providerName)
        ? getComponent(providerName)
        : () => null) as React.ComponentType<{
        children?: React.ReactNode;
    }>;
    const Modal = componentExists ? getComponent<ModalProps>(componentName) : () => null;
    const Button = (hasComponent('Button') ? getComponent('Button') : 'button') as React.ElementType;
    const BodyM = getTextComponent() as React.ElementType;
    const H3 = getHeadlineComponent() as React.ElementType;

    afterEach(() => {
        // некоторые тесты оставляют открытые модалки и не сбрасывают overflowY у body
        document.body.style.overflowY = 'unset';
    });

    function Demo({
        open = false,
        withBlur = false,
        hasClose,
        closeOnEsc = true,
        closeOnOverlayClick = true,
    }: {
        open?: boolean;
        withBlur?: boolean;
        hasClose?: boolean;
        closeOnEsc?: boolean;
        closeOnOverlayClick?: boolean;
    }) {
        const [isOpen, setIsOpen] = useState(open);

        return (
            <PopupProvider>
                <Button text="Открыть модальное окно" onClick={() => setIsOpen(true)} />
                <Modal
                    opened={isOpen}
                    onClose={() => setIsOpen(false)}
                    withBlur={withBlur}
                    hasBody
                    hasClose={hasClose}
                    closeOnEsc={closeOnEsc}
                    closeOnOverlayClick={closeOnOverlayClick}
                    style={modalStyle}
                >
                    <H3>{heading}</H3>
                    <BodyM>{text}</BodyM>
                    <Button text="Закрыть" onClick={() => setIsOpen(false)} />
                </Modal>
            </PopupProvider>
        );
    }

    function Double() {
        const [isOpenA, setIsOpenA] = useState(false);
        const [isOpenB, setIsOpenB] = useState(false);

        return (
            <PopupProvider>
                <Button text="Open modal A" onClick={() => setIsOpenA(true)} />
                <Modal id="modalA" opened={isOpenA} onClose={() => setIsOpenA(false)} hasBody style={modalStyle}>
                    <H3>Modal A</H3>
                    <BodyM>{text}</BodyM>
                    <Button text="Open modal B" onClick={() => setIsOpenB(true)} />
                    <Button text="Close-A" onClick={() => setIsOpenA(false)} />
                </Modal>
                <Modal id="modalB" opened={isOpenB} onClose={() => setIsOpenB(false)} hasBody style={modalStyle}>
                    <H3>Modal B</H3>
                    <BodyM>{text}</BodyM>
                    <Button text="Close-B" onClick={() => setIsOpenB(false)} />
                </Modal>
            </PopupProvider>
        );
    }

    function Custom(props: { closeOnEsc?: boolean; closeOnOverlayClick?: boolean; hasClose?: boolean }) {
        const [isOpenA, setIsOpenA] = useState(false);
        const [isOpenB, setIsOpenB] = useState(false);

        const otherButton = useRef<HTMLButtonElement | null>(null);
        const closeBtnRef = useRef<HTMLButtonElement | null>(null);

        return (
            <PopupProvider>
                <Button text="Open modal A" onClick={() => setIsOpenA(true)} />
                <Button
                    style={{ margin: '0 10px' }}
                    text="Open modal B"
                    onClick={() => setIsOpenB(true)}
                    ref={otherButton}
                />
                <Modal
                    id="modalA"
                    opened={isOpenA}
                    onClose={() => setIsOpenA(false)}
                    initialFocusRef={closeBtnRef}
                    focusAfterRef={otherButton}
                    hasBody
                    style={modalStyle}
                    {...props}
                >
                    <H3>Modal A</H3>
                    <BodyM>{text}</BodyM>
                    <Button text="First button" onClick={() => setIsOpenA(false)} />
                    <Button
                        style={{ margin: '0 10px' }}
                        ref={closeBtnRef}
                        text="Close-A"
                        onClick={() => setIsOpenA(false)}
                    />
                </Modal>
                <Modal
                    id="modalB"
                    opened={isOpenB}
                    onClose={() => setIsOpenB(false)}
                    hasBody
                    style={modalStyle}
                    {...props}
                >
                    <H3>Modal B</H3>
                    <BodyM>{text}</BodyM>
                    <Button text="Close-B" onClick={() => setIsOpenB(false)} />
                </Modal>
            </PopupProvider>
        );
    }

    itSkipB2C('simple', () => {
        mount(<Demo />);

        cy.get('button').click();

        cy.matchImageSnapshot();
    });

    itSkipB2C('open', () => {
        mount(<Demo open />);

        cy.matchImageSnapshot();
    });

    it('close', () => {
        mount(<Demo />);

        cy.get('button').click();
        cy.get('.popup-base-root').should('be.visible');
        cy.get('body').type('{esc}');
        cy.get('.popup-base-root').should('not.exist');
    });

    it('close overlay', () => {
        mount(<Demo />);

        cy.get('button').click();
        cy.get('.popup-base-root').should('be.visible');
        cy.get('body').click(5, 5);
        cy.get('.popup-base-root').should('not.exist');
    });

    it('close X', () => {
        cy.viewport(800, 600);
        mount(<Demo />);

        cy.get('button').click();
        cy.get('.popup-base-root').should('be.visible');
        cy.get('[data-test="modal-close"]').click();
        cy.get('.popup-base-root').should('not.exist');
    });

    it('double close', () => {
        mount(<Double />);

        cy.get('button').contains('Open modal A').click();
        cy.get('button').contains('Open modal B').click();
        cy.get('.popup-base-root').should('be.visible');
        cy.get('body').click(5, 5);
        cy.get('div').contains('Modal A').should('be.visible');
        cy.get('body').click(5, 5);
        cy.get('.popup-base-root').should('not.exist');
    });

    itSkipB2C('withBlur', () => {
        mount(<Demo withBlur />);

        cy.get('button').click();

        cy.matchImageSnapshot();
    });

    it('check focus trap', () => {
        cy.viewport(800, 600);
        mount(<Double />);

        cy.get('button').first().click();
        cy.get('button').contains('Open modal B').click();
        cy.get('button').contains('Close-B').click();
        cy.focused().should(($p) => {
            expect($p).to.contain('Open modal B');
        });

        cy.pressKey('Tab');
        cy.pressKey('Tab');
        cy.pressKey('Tab');

        cy.focused().should(($p) => {
            expect($p).to.contain('Open modal B');
        });
        cy.get('button').contains('Close-A').click();
        cy.focused().should(($p) => {
            expect($p).to.contain('Open modal A');
        });
    });

    it.skip('focus initial - later', () => {
        mount(<Custom />);

        cy.get('button').first().click();
        cy.focused().should(($p) => {
            expect($p).contain('Close-A');
        });
        cy.get('button').contains('Close-A').click();
        cy.focused().should(($p) => {
            expect($p).to.contain('Open modal B');
        });
    });

    it('forbidden close', () => {
        mount(<Custom closeOnEsc={false} closeOnOverlayClick={false} />);

        cy.get('button').first().click();
        cy.get('.popup-base-root').should('be.visible');

        // overlay
        cy.get('body').click(5, 5);
        cy.get('.popup-base-root').should('exist');

        // esc
        cy.get('body').type('{esc}');
        cy.get('.popup-base-root').should('exist');
    });

    itSkipB2C('without close icon', () => {
        mount(<Custom hasClose={false} />);

        cy.get('button').contains('Open modal A').type('{enter}');
        cy.matchImageSnapshot();
    });
});
