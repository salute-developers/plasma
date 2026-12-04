import React from 'react';
import { mount, getComponent, getDescribeFN, hasComponent, getBaseVisualTests, PadMe } from '@salutejs/plasma-cy-utils';
// @ts-ignore
import { IconEdit } from 'override/_Icon';

import type { IconButtonProps } from '../IconButton/IconButton.types';

import type { ToolbarProps } from './Toolbar.types';

const componentExists = hasComponent('Toolbar') && hasComponent('IconButton');
const describeFn = getDescribeFN('Toolbar');

const IconButton = hasComponent('IconButton') ? getComponent<IconButtonProps>('IconButton') : () => null;

const ExampleButton = (props: IconButtonProps) => (
    <IconButton {...props} view="clear">
        <IconEdit />
    </IconButton>
);

getBaseVisualTests({
    component: 'Toolbar',
    componentProps: {},
    children: ({ size }) => (
        <>
            <ExampleButton size={size} />
            <ExampleButton size={size} />
            <ExampleButton size={size} />
        </>
    ),
    configPropsForMatrix: ['view', 'size'],
});

describeFn('Toolbar', () => {
    const Toolbar = componentExists ? getComponent<ToolbarProps>('Toolbar') : () => null;
    const ToolbarDivider = hasComponent('ToolbarDivider') ? getComponent('ToolbarDivider') : () => null;

    it('orientation', () => {
        mount(
            <>
                <Toolbar>
                    <ExampleButton />
                    <ExampleButton />
                    <ExampleButton />
                </Toolbar>
                <PadMe />
                <Toolbar orientation="horizontal">
                    <ExampleButton />
                    <ExampleButton />
                    <ExampleButton />
                </Toolbar>
            </>,
        );

        cy.matchImageSnapshot();
    });

    it('without shadow', () => {
        mount(
            <>
                <Toolbar hasShadow={false}>
                    <ExampleButton />
                    <ExampleButton />
                    <ExampleButton />
                </Toolbar>
                <PadMe />
                <Toolbar hasShadow={false} orientation="horizontal">
                    <ExampleButton />
                    <ExampleButton />
                    <ExampleButton />
                </Toolbar>
            </>,
        );

        cy.matchImageSnapshot();
    });

    it('with divider', () => {
        mount(
            <>
                <Toolbar>
                    <ExampleButton />
                    <ExampleButton />
                    <ExampleButton />
                    <ToolbarDivider />
                    <ExampleButton />
                    <ExampleButton />
                </Toolbar>
                <PadMe />
                <Toolbar orientation="horizontal">
                    <ExampleButton />
                    <ExampleButton />
                    <ExampleButton />
                    <ToolbarDivider />
                    <ExampleButton />
                    <ExampleButton />
                </Toolbar>
            </>,
        );

        cy.matchImageSnapshot();
    });
});
