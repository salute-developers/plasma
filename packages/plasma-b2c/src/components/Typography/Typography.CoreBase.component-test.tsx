import React, { ReactNode } from 'react';
import { mount, CypressTestDecorator, getComponent } from '@salutejs/plasma-cy-utils';

describe('plasma-core: Typography', () => {
    const BodyM = getComponent('BodyM');
    const BodyS = getComponent('BodyS');
    const BodyXS = getComponent('BodyXS');
    const H1 = getComponent('H1');
    const TextM = getComponent('TextM');

    const Container = ({ children }: { children: ReactNode }) => <div style={{ width: '50px' }}>{children}</div>;

    it('Typography with breakWord', () => {
        mount(
            <CypressTestDecorator>
                <style>{`
                    body {
                        font-family: "SB Sans Text", sans-serif;
                    }
                `}</style>
                <Container>
                    <BodyM breakWord>Hello BodyM</BodyM>
                    <BodyS breakWord>Hello BodyS</BodyS>
                    <BodyXS breakWord>Hello BodyXS</BodyXS>
                    <H1 breakWord>Hello H1</H1>
                    <TextM breakWord>Hello TextM</TextM>
                </Container>
            </CypressTestDecorator>,
        );

        cy.viewport(500, 598);
        cy.matchImageSnapshot();
    });

    it('Typography without breakWord', () => {
        mount(
            <CypressTestDecorator>
                <style>{`
                    body {
                        font-family: "SB Sans Text", sans-serif;
                    }
                `}</style>
                <Container>
                    <BodyM breakWord={false}>Hello BodyM</BodyM>
                    <BodyS breakWord={false}>Hello BodyS</BodyS>
                    <BodyXS breakWord={false}>Hello BodyXS</BodyXS>
                    <H1 breakWord={false}>Hello H1</H1>
                    <TextM breakWord={false}>Hello TextM</TextM>
                </Container>
            </CypressTestDecorator>,
        );

        cy.matchImageSnapshot();
    });
});
