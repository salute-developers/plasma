import React from 'react';
import { mount, getComponent, getDescribeFN, hasComponent, getBaseVisualTests } from '@salutejs/plasma-cy-utils';
// @ts-ignore
import { IconHouse, IconSettings, IconEdit } from 'override/_Icon';

import type { NavigationRailProps } from './NavigationRail.types';

type Sections = NavigationRailProps['sections'];

const componentExists = hasComponent('NavigationRail');
const describeFn = getDescribeFN('NavigationRail');

const sizes = ['s', 'm', 'l'];

const sectionsWithIcons: Sections = [
    {
        items: [{ label: 'Item 0', icon: <IconHouse /> }],
    },
    {
        label: 'Section 1',
        items: [
            { label: 'Item 1 Selected', icon: <IconHouse />, selected: true },
            { label: 'Item 2 Link', icon: <IconEdit />, href: 'https://google.com' },
            { label: 'Item 3 Disabled', icon: <IconHouse />, disabled: true },
            { label: 'Item 4 with Indicator', icon: <IconHouse />, hasIndicator: true },
            { label: 'Item 5 with Counter', icon: <IconHouse />, counter: 15 },
        ],
    },
    {
        hasDivider: true,
        items: [{ label: 'Item 6', icon: <IconSettings /> }],
    },
];

const customContentLeft = <div style={{ backgroundColor: '#08080816', width: '100%', height: '100%' }} />;

const sectionsWithContentLeft: Sections = [
    {
        label: 'Custom Content',
        items: [
            { label: 'Item 1 Selected', contentLeft: customContentLeft, selected: true },
            { label: 'Item 2 with Indicator', contentLeft: customContentLeft, hasIndicator: true },
            { label: 'Item 3 with Counter', contentLeft: customContentLeft, counter: 1 },
            { label: 'Item 4 Disabled', contentLeft: customContentLeft, disabled: true },
        ],
    },
];

const sectionsWithExtraPlacement: Sections = (['absolute', 'end', 'none'] as const).map((extraPlacement) => ({
    label: `Placement ${extraPlacement}`,
    items: [
        { label: 'Indicator', icon: <IconHouse />, hasIndicator: true, extraPlacement },
        { label: 'Counter', icon: <IconHouse />, counter: 15, extraPlacement },
    ],
}));

const sectionsWithLongLabels: Sections = [
    {
        label: 'Section with a very long label that might overflow the container width',
        items: [
            { label: 'Item with an extremely long label that should be truncated', icon: <IconHouse /> },
            {
                label: 'Item with an extremely long label and a counter',
                icon: <IconHouse />,
                counter: 999,
                extraPlacement: 'end',
            },
            { label: 'Short item', icon: <IconHouse /> },
        ],
    },
];

const Container = ({ children }: { children: React.ReactNode }) => (
    <div style={{ width: '100%', height: '100vh', transform: 'translateZ(0)' }}>{children}</div>
);

const SlotContainer = ({ children }: { children: React.ReactNode }) => (
    <div
        style={{
            border: '1px solid #08080816',
            padding: '2px',
            minHeight: '24px',
            overflow: 'hidden',
            boxSizing: 'content-box',
        }}
    >
        {children}
    </div>
);

getBaseVisualTests({
    component: 'NavigationRail',
    componentProps: {
        sections: sectionsWithIcons,
    },
    children: <div>Main content</div>,
    configPropsForMatrix: ['view', 'size'],
});

describeFn('NavigationRail', () => {
    const NavigationRail = componentExists ? getComponent<NavigationRailProps>('NavigationRail') : () => null;

    const mountRail = (props: NavigationRailProps) =>
        mount(
            <Container>
                <NavigationRail {...props}>
                    <div>Main content</div>
                </NavigationRail>
            </Container>,
        );

    sizes.forEach((size) => {
        it(`closed, size=${size}`, () => {
            mountRail({ sections: sectionsWithIcons, size, opened: false });

            cy.matchImageSnapshot();
        });

        it(`custom contentLeft, size=${size}`, () => {
            mountRail({ sections: sectionsWithContentLeft, size });

            cy.matchImageSnapshot();
        });

        it(`closed custom contentLeft, size=${size}`, () => {
            mountRail({ sections: sectionsWithContentLeft, size, opened: false });

            cy.matchImageSnapshot();
        });
    });

    it('extraPlacement', () => {
        mountRail({ sections: sectionsWithExtraPlacement });

        cy.matchImageSnapshot();
    });

    it('closed extraPlacement', () => {
        mountRail({ sections: sectionsWithExtraPlacement, opened: false });

        cy.matchImageSnapshot();
    });

    it('header and footer', () => {
        mountRail({
            sections: sectionsWithIcons,
            header: <SlotContainer>Header</SlotContainer>,
            footer: <SlotContainer>Footer</SlotContainer>,
        });

        cy.matchImageSnapshot();
    });

    it('long labels', () => {
        mountRail({ sections: sectionsWithLongLabels });

        cy.matchImageSnapshot();
    });

    it('mode=drawer', () => {
        mountRail({ sections: sectionsWithIcons, mode: 'drawer' });

        cy.matchImageSnapshot();
    });

    it('mode=overlay', () => {
        mountRail({ sections: sectionsWithIcons, mode: 'overlay' });

        cy.matchImageSnapshot();
    });
});
