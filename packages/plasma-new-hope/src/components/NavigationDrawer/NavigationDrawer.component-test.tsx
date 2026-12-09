import React, { useState } from 'react';
import {
    mount,
    getComponent,
    getDescribeFN,
    hasComponent,
    getBaseVisualTests,
    skipForPackages,
} from '@salutejs/plasma-cy-utils';
// @ts-ignore
import { IconHouse, IconSettings, IconEdit } from 'override/_Icon';

import type { NavigationDrawerProps } from './NavigationDrawer.types';

const packagesForSkip = ['plasma-web'];
const componentExists = hasComponent('NavigationDrawer');
const pkgName = Cypress.env('package');
const describeFn =
    packagesForSkip.includes(pkgName) || !componentExists ? describe.skip : getDescribeFN('NavigationDrawer');
const itSkipForBizcom = skipForPackages(['sdds-bizcom']);

const sectionsBasic = [
    {
        items: [{ label: 'Item 0' }],
    },
    {
        label: 'Section 1',
        items: [
            {
                label: 'Item 1 Selected',
                selected: true,
            },
            {
                label: 'Link to Google',
                href: 'https://google.com',
            },
            {
                label: 'Item 3 Disabled',
                disabled: true,
            },
            {
                label: 'Item 4 with Indicator',
                hasIndicator: true,
            },
            {
                label: 'Item 5 with Counter',
                counter: 5,
            },
        ],
    },
    {
        label: 'Section 2',
        items: [{ label: 'Item 6' }],
    },
];

const sectionsWithIcons = [
    {
        items: [{ label: 'Item 0', icon: <IconHouse /> }],
    },
    {
        label: 'Section 1',
        items: [
            {
                label: 'Item 1 Selected',
                icon: <IconHouse />,
                selected: true,
            },
            {
                label: 'Link to Google',
                icon: <IconEdit />,
                href: 'https://google.com',
            },
            {
                label: 'Item 3 Disabled',
                icon: <IconHouse />,
                disabled: true,
            },
            {
                label: 'Item 4 with Indicator',
                icon: <IconHouse />,
                hasIndicator: true,
            },
            {
                label: 'Item 5 with Counter',
                icon: <IconHouse />,
                counter: 15,
            },
        ],
    },
    {
        label: 'Section 2',
        items: [{ label: 'Item 6', icon: <IconSettings /> }],
    },
];

const customContentLeft = <div style={{ backgroundColor: '#08080816', width: '100%', height: '100%' }} />;

const sectionsWithContentLeft = [
    {
        label: 'Section with Custom Content',
        items: [
            {
                label: 'Item 1',
                contentLeft: customContentLeft,
                selected: true,
            },
            {
                label: 'Item 2',
                contentLeft: customContentLeft,
                counter: 1,
            },
            {
                label: 'Item 3 Disabled',
                contentLeft: customContentLeft,
                disabled: true,
            },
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
    component: 'NavigationDrawer',
    componentProps: {
        sections: sectionsWithIcons,
    },
    children: <div>Main content</div>,
    configPropsForMatrix: ['view', 'size'],
    packagesForSkip,
});

describeFn('NavigationDrawer', () => {
    const NavigationDrawer = componentExists ? getComponent<NavigationDrawerProps>('NavigationDrawer') : () => null;

    describe('Basic functionality', () => {
        it('renders with basic sections', () => {
            mount(
                <Container>
                    {/* @ts-expect-error withContentLeft=false disables icons layout */}
                    <NavigationDrawer sections={sectionsBasic} withContentLeft={false}>
                        <div>Main content</div>
                    </NavigationDrawer>
                </Container>,
            );
            cy.matchImageSnapshot();
        });

        it('renders with icons when withContentLeft is true', () => {
            mount(
                <Container>
                    <NavigationDrawer sections={sectionsWithIcons}>
                        <div>Main content</div>
                    </NavigationDrawer>
                </Container>,
            );
            cy.matchImageSnapshot();
        });

        it('renders with custom contentLeft', () => {
            mount(
                <Container>
                    <NavigationDrawer sections={sectionsWithContentLeft}>
                        <div>Main content</div>
                    </NavigationDrawer>
                </Container>,
            );
            cy.matchImageSnapshot();
        });

        it('renders with header and footer', () => {
            mount(
                <Container>
                    <NavigationDrawer
                        sections={sectionsBasic}
                        header={<SlotContainer>Header Content</SlotContainer>}
                        footer={<SlotContainer>Footer Content</SlotContainer>}
                        // @ts-expect-error withContentLeft=false disables icons layout
                        withContentLeft={false}
                    >
                        <div>Main content</div>
                    </NavigationDrawer>
                </Container>,
            );
            cy.matchImageSnapshot();
        });

        it('renders with very long labels', () => {
            const sectionsWithLongLabels = [
                {
                    label: 'Section with a very long label that might overflow the container width',
                    items: [
                        {
                            label: 'Item with extremely long label that should be handled gracefully by the component',
                        },
                        {
                            label: 'Short item',
                        },
                    ],
                },
            ];

            mount(
                <Container>
                    <NavigationDrawer sections={sectionsWithLongLabels as never}>
                        <div>Content with long labels</div>
                    </NavigationDrawer>
                </Container>,
            );
            cy.matchImageSnapshot();
        });

        it('renders with high counter values', () => {
            const sectionsWithHighCounters = [
                {
                    label: 'High Counters',
                    items: [
                        { label: 'Low counter', counter: 1 },
                        { label: 'High counter', counter: 999 },
                        { label: 'Very high counter', counter: 9999 },
                    ],
                },
            ];

            mount(
                <Container>
                    {/* @ts-expect-error withContentLeft=false disables icons layout */}
                    <NavigationDrawer sections={sectionsWithHighCounters} withContentLeft={false}>
                        <div>Content with high counters</div>
                    </NavigationDrawer>
                </Container>,
            );
            cy.matchImageSnapshot();
        });
    });

    describe('Sizes', () => {
        it('renders with size m', () => {
            mount(
                <Container>
                    <NavigationDrawer sections={sectionsWithIcons} size="m">
                        <div>Main content - Size M</div>
                    </NavigationDrawer>
                </Container>,
            );
            cy.matchImageSnapshot();
        });

        it('renders closed with size m', () => {
            mount(
                <Container>
                    <NavigationDrawer sections={sectionsWithIcons} size="m" opened={false}>
                        <div>Main content - Size M Closed</div>
                    </NavigationDrawer>
                </Container>,
            );
            cy.matchImageSnapshot();
        });

        it('renders custom contentLeft with size m', () => {
            mount(
                <Container>
                    <NavigationDrawer sections={sectionsWithContentLeft} size="m">
                        <div>Main content - Size M Custom ContentLeft</div>
                    </NavigationDrawer>
                </Container>,
            );
            cy.matchImageSnapshot();
        });

        it('renders closed custom contentLeft with size m', () => {
            mount(
                <Container>
                    <NavigationDrawer sections={sectionsWithContentLeft} size="m" opened={false}>
                        <div>Main content - Size M Closed Custom ContentLeft</div>
                    </NavigationDrawer>
                </Container>,
            );
            cy.matchImageSnapshot();
        });

        it('renders with size l', () => {
            mount(
                <Container>
                    <NavigationDrawer sections={sectionsWithIcons} size="l">
                        <div>Main content - Size L</div>
                    </NavigationDrawer>
                </Container>,
            );
            cy.matchImageSnapshot();
        });

        it('renders closed with size l', () => {
            mount(
                <Container>
                    <NavigationDrawer sections={sectionsWithIcons} size="l" opened={false}>
                        <div>Main content - Size L Closed</div>
                    </NavigationDrawer>
                </Container>,
            );
            cy.matchImageSnapshot();
        });
    });

    describe('Different modes', () => {
        it('renders in drawer mode', () => {
            mount(
                <Container>
                    <NavigationDrawer sections={sectionsWithIcons} mode="drawer" opened>
                        <div>Main content - Drawer mode</div>
                    </NavigationDrawer>
                </Container>,
            );
            cy.matchImageSnapshot();
        });

        it('renders in overlay mode', () => {
            mount(
                <Container>
                    <NavigationDrawer sections={sectionsWithIcons} mode="overlay" opened>
                        <div>Main content - Overlay mode</div>
                    </NavigationDrawer>
                </Container>,
            );
            cy.matchImageSnapshot();
        });
    });

    describe('Close state', () => {
        it('renders closed state', () => {
            mount(
                <Container>
                    <NavigationDrawer sections={sectionsWithIcons} opened={false}>
                        <div>Main content - Closed</div>
                    </NavigationDrawer>
                </Container>,
            );
            cy.matchImageSnapshot();
        });
    });

    describe('Interactive behavior', () => {
        const NavigationDrawerWithItemClicks = () => {
            const [clickedItem, setClickedItem] = useState('');

            const sectionsWithClickHandlers = [
                {
                    label: 'Clickable Items',
                    items: [
                        {
                            label: 'Click me',
                            onClick: () => setClickedItem('Item 1'),
                        },
                        {
                            label: 'Or click me',
                            onClick: () => setClickedItem('Item 2'),
                        },
                        {
                            label: 'Disabled item',
                            disabled: true,
                            onClick: () => setClickedItem('Should not click'),
                        },
                    ],
                },
            ];

            return (
                <NavigationDrawer sections={sectionsWithClickHandlers}>
                    <div data-testid="clicked-item">Clicked: {clickedItem}</div>
                </NavigationDrawer>
            );
        };

        it('handles menu item clicks', () => {
            mount(
                <Container>
                    <NavigationDrawerWithItemClicks />
                </Container>,
            );

            cy.get('[data-testid="clicked-item"]').should('contain', 'Clicked: ');

            cy.contains('Click me').click();
            cy.get('[data-testid="clicked-item"]').should('contain', 'Clicked: Item 1');

            cy.contains('Or click me').click();
            cy.get('[data-testid="clicked-item"]').should('contain', 'Clicked: Item 2');

            cy.contains('Disabled item').click({ force: true });
            cy.get('[data-testid="clicked-item"]').should('contain', 'Clicked: Item 2');
        });

        it('should have a link to Google', () => {
            mount(
                <Container>
                    <NavigationDrawer sections={sectionsWithIcons}>
                        <div>Content with Google link</div>
                    </NavigationDrawer>
                </Container>,
            );

            cy.contains('Link to Google').should('exist');
            cy.contains('Link to Google').should('have.attr', 'href', 'https://google.com');
        });

        it('collapses and expands section on header click', () => {
            mount(
                <Container>
                    {/* @ts-expect-error withContentLeft=false disables icons layout */}
                    <NavigationDrawer sections={sectionsBasic} withContentLeft={false}>
                        <div>Main content</div>
                    </NavigationDrawer>
                </Container>,
            );

            cy.contains('Item 1 Selected').should('exist');
            cy.contains('Section 1').click();
            cy.contains('Item 1 Selected').should('not.exist');
            cy.get('.navigation-drawer-arrow-inverse').should('exist');

            cy.contains('Section 1').click();
            cy.contains('Item 1 Selected').should('exist');
            cy.get('.navigation-drawer-arrow-inverse').should('not.exist');
        });

        it('calls onHide when overlay is clicked', () => {
            const NavigationDrawerWithOverlay = () => {
                const [opened, setOpened] = useState(true);

                return (
                    <NavigationDrawer
                        sections={sectionsWithIcons}
                        mode="overlay"
                        opened={opened}
                        onHide={() => setOpened(false)}
                    >
                        <div data-testid="overlay-state">{opened ? 'opened' : 'closed'}</div>
                    </NavigationDrawer>
                );
            };

            mount(
                <Container>
                    <NavigationDrawerWithOverlay />
                </Container>,
            );

            cy.get('[data-testid="overlay-state"]').should('contain', 'opened');
            cy.get('.navigation-drawer-sidebar').next().click({ force: true });
            cy.get('[data-testid="overlay-state"]').should('contain', 'closed');
        });
    });

    describe('sectionIconPlacement', () => {
        itSkipForBizcom('does not pin icon to the end without explicit placement', () => {
            mount(
                <Container>
                    {/* @ts-expect-error withContentLeft=false disables icons layout */}
                    <NavigationDrawer sections={sectionsBasic} withContentLeft={false}>
                        <div>Main content</div>
                    </NavigationDrawer>
                </Container>,
            );

            cy.get('.navigation-drawer-section-icon-placement-end').should('not.exist');
        });

        it('defaults to end placement in bizcom', function () {
            if (pkgName !== 'sdds-bizcom') {
                this.skip();
            }

            mount(
                <Container>
                    <NavigationDrawer sections={sectionsWithIcons}>
                        <div>Main content</div>
                    </NavigationDrawer>
                </Container>,
            );

            cy.get('.navigation-drawer-section-icon-placement-end').should('exist');
            cy.matchImageSnapshot();
        });

        it('marks section header when placement is end', () => {
            mount(
                <Container>
                    <NavigationDrawer sections={sectionsWithIcons} sectionIconPlacement="end">
                        <div>Main content</div>
                    </NavigationDrawer>
                </Container>,
            );

            cy.get('.navigation-drawer-section-icon-placement-end').should('exist');
            cy.matchImageSnapshot();
        });

        it('keeps start placement without end class', () => {
            mount(
                <Container>
                    <NavigationDrawer sections={sectionsWithIcons} sectionIconPlacement="start">
                        <div>Main content</div>
                    </NavigationDrawer>
                </Container>,
            );

            cy.get('.navigation-drawer-section-icon-placement-end').should('not.exist');
        });
    });
});
