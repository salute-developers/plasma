import React from 'react';
import { mount, PadMe } from '@salutejs/plasma-cy-utils';

import { Mask } from '../../../examples/components/_beta/Mask/Mask';
import { maskConfigurations } from '../../../examples/components/_beta/Mask/Mask.config';

const appearances = Object.keys(maskConfigurations) as Array<keyof typeof maskConfigurations>;
const sizes = ['xl', 'l', 'm', 's', 'xs'] as const;
const validationStates = ['default', 'positive', 'warning', 'negative'] as const;

const componentProps = {
    defaultValue: '123456',
    mask: '000-000',
    label: { value: 'Mask' },
    caption: 'Helper text',
    hint: { value: 'Hint' },
    rootProps: { style: { width: 320 } },
};

describe('Mask (beta)', () => {
    appearances.forEach((appearance) => {
        it(`appearance=${appearance}`, () => {
            mount(<Mask {...componentProps} appearance={appearance} />);

            cy.matchImageSnapshot();
        });
    });

    sizes.forEach((size) => {
        it(`size=${size}`, () => {
            mount(
                <>
                    <Mask {...componentProps} appearance="DefaultLabelOuter" size={size} />
                    <PadMe />
                    {size !== 'xs' && <Mask {...componentProps} appearance="DefaultLabelInner" size={size} />}
                </>,
            );

            cy.matchImageSnapshot();
        });
    });

    validationStates.forEach((validationState) => {
        it(`validationState=${validationState}`, () => {
            mount(
                <>
                    <Mask {...componentProps} appearance="DefaultLabelOuter" validationState={validationState} />
                    <PadMe />
                    <Mask {...componentProps} appearance="ClearLabelOuter" validationState={validationState} />
                </>,
            );

            cy.matchImageSnapshot();
        });
    });
});
