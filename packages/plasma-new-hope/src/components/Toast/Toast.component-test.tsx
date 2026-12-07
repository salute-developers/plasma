import React from 'react';
import type { FC, PropsWithChildren } from 'react';
import { mount, getComponent, getDescribeFN, hasComponent, getBaseVisualTests } from '@salutejs/plasma-cy-utils';
// @ts-ignore
import { IconPlasma } from 'override/_Icon';

import type { ButtonProps } from '../Button/Button.types';

import type { ToastControllerProps, ToastProps } from './Toast.types';
import type { ToastContextType, ToastProviderProps } from './ToastProvider/ToastProvider.types';

const componentExists = hasComponent('Toast');
const useToastExists = hasComponent('useToast');
const providerExists = hasComponent('ToastProvider');
const buttonExists = hasComponent('Button');
const describeFn = getDescribeFN('Toast');

const Icon = () => <IconPlasma color="inherit" size="xs" />;

const componentProps = {
    text: 'Short Text Message Without Action',
    contentLeft: <Icon />,
    hasClose: true,
    style: {
        position: 'fixed' as const,
        left: '50%',
    },
};

getBaseVisualTests({
    component: 'Toast',
    componentProps,
    configPropsForMatrix: ['view', 'size'],
});

describeFn('Toast', () => {
    const Toast = componentExists ? getComponent<ToastProps>('Toast') : () => null;
    const useToast = useToastExists ? getComponent<() => ToastContextType>('useToast') : () => ({} as ToastContextType);
    const ToastProvider = providerExists
        ? getComponent<ToastProviderProps>('ToastProvider')
        : ({ children }: PropsWithChildren) => <>{children}</>;
    const Button = buttonExists ? getComponent<ButtonProps>('Button') : () => null;

    const Container: FC<PropsWithChildren> = ({ children }) => (
        <div style={{ position: 'fixed', transform: 'translateX(50%)' }}>{children}</div>
    );

    const ToastWrapper: FC<PropsWithChildren> = ({ children }) => <ToastProvider>{children}</ToastProvider>;

    it('default', () => {
        mount(
            <ToastWrapper>
                <Container>
                    <Toast text="Short Text Message Without Action" />
                </Container>
            </ToastWrapper>,
        );

        cy.matchImageSnapshot();
    });

    it('textColor', () => {
        mount(
            <ToastWrapper>
                <Container>
                    <Toast text="Custom color" textColor="cyan" />
                </Container>
            </ToastWrapper>,
        );

        cy.matchImageSnapshot();
    });

    it('with close', () => {
        mount(
            <ToastWrapper>
                <Container>
                    <Toast text="Short Text Message Without Action" hasClose />
                </Container>
            </ToastWrapper>,
        );

        cy.matchImageSnapshot();
    });

    it('with content-left', () => {
        mount(
            <ToastWrapper>
                <Container>
                    <Toast text="Short Text Message Without Action" contentLeft={<Icon />} />
                </Container>
            </ToastWrapper>,
        );

        cy.matchImageSnapshot();
    });

    describe('useToast', () => {
        const text = 'Short Text Message Without Action';
        const textLong =
            'Long Text Message Without Action Long Text Message Without Action Long Text Message Without Action';

        type InteractiveProps = {
            text?: string;
            position?: ToastControllerProps['position'];
            timeout?: number;
            pilled?: boolean;
            hasClose?: boolean;
            enableContentLeft?: boolean;
            view?: string;
        };

        const Interactive: FC<InteractiveProps> = ({
            text: _text,
            position,
            timeout,
            pilled,
            hasClose,
            enableContentLeft,
            view,
        }) => {
            const { showToast } = useToast();
            const ContentLeft = enableContentLeft ? <Icon /> : undefined;
            const onShowToast = () =>
                showToast({
                    text: _text,
                    view,
                    pilled,
                    position,
                    timeout,
                    hasClose,
                    contentLeft: ContentLeft,
                });

            return <Button id="show" text="show" onClick={onShowToast} />;
        };

        it('showToast', () => {
            mount(
                <ToastWrapper>
                    <Interactive text={text} />
                </ToastWrapper>,
            );

            cy.get('#show').click();

            cy.get('div').contains(text);
            cy.matchImageSnapshot();
        });

        it('pilled', () => {
            mount(
                <ToastWrapper>
                    <Interactive text={text} pilled />
                </ToastWrapper>,
            );

            cy.get('#show').click();

            cy.get('div').contains(text);
            cy.matchImageSnapshot();
        });

        it('position', () => {
            mount(
                <ToastWrapper>
                    <Interactive text={text} position="top" />
                </ToastWrapper>,
            );

            cy.get('#show').click();

            cy.get('div').contains(text);
            cy.matchImageSnapshot();
        });

        it('dumm', () => {
            mount(
                <ToastWrapper>
                    <Interactive />
                </ToastWrapper>,
            );

            cy.get('#show').click();

            cy.matchImageSnapshot();
        });

        it('timeout', () => {
            mount(
                <ToastWrapper>
                    <Interactive text={text} timeout={0} />
                </ToastWrapper>,
            );

            cy.get('#show').click();

            cy.get('div').contains(text);
            cy.matchImageSnapshot();
        });

        it('two lines', () => {
            mount(
                <ToastWrapper>
                    <Interactive text={textLong} />
                </ToastWrapper>,
            );

            cy.get('#show').click();

            cy.get('div').contains(textLong);
            cy.matchImageSnapshot();
        });

        it('two lines: additional content', () => {
            mount(
                <ToastWrapper>
                    <Interactive text={textLong} enableContentLeft hasClose />
                </ToastWrapper>,
            );

            cy.get('#show').click();

            cy.get('div').contains(textLong);
            cy.matchImageSnapshot();
        });
    });

    // TODO: вынести поведенческие проверки в unit тесты
    it('clearTimeout on hide', () => {
        const shortText = 'Short Text Message';
        // TODO: https://github.com/salute-developers/plasma/issues/334
        const Interactive = () => {
            const { showToast, hideToast } = useToast();
            const onShowToast = () =>
                showToast({
                    text: shortText,
                    position: 'top',
                    timeout: 600,
                });

            return (
                <>
                    <Button id="show" text="show" onClick={onShowToast} />
                    <Button id="hide" text="hide" onClick={hideToast} />
                </>
            );
        };

        mount(
            <ToastWrapper>
                <Interactive />
            </ToastWrapper>,
        );

        cy.get('#show').click();
        cy.get('div').contains(shortText);

        cy.get('#hide').click();
        cy.get('div').contains(shortText).should('not.exist');

        cy.get('#show').click();
        cy.get('div').contains(shortText);

        cy.matchImageSnapshot();
    });

    it('offset', () => {
        const Interactive = () => {
            const { showToast } = useToast();
            const onShowToast = () =>
                showToast({
                    text: 'Toast component test with offset props',
                    offset: 10,
                });

            return <Button id="show" text="show" onClick={onShowToast} />;
        };

        mount(
            <ToastWrapper>
                <Interactive />
            </ToastWrapper>,
        );

        cy.get('#show').click();

        cy.matchImageSnapshot();
    });

    it('defaultToastArgs', () => {
        const defaultToastArgs = {
            text: 'Toast without args',
            pilled: true,
            offset: 5,
            hasClose: true,
        };

        const ToastWithoutArgs = () => {
            const { showToast } = useToast();
            const onShowToast = () => showToast();

            return <Button id="show" text="show" onClick={onShowToast} />;
        };

        mount(
            <ToastProvider defaultToastArgs={defaultToastArgs}>
                <ToastWithoutArgs />
            </ToastProvider>,
        );

        cy.get('#show').click();

        cy.matchImageSnapshot();
    });
});
