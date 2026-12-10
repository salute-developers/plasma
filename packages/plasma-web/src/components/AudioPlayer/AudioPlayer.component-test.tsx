import React from 'react';
import { mount, getComponent } from '@salutejs/plasma-cy-utils';

describe('AudioPlayer', () => {
    const AudioPlayer = getComponent('AudioPlayer');

    const item = {
        name: 'Kavinsky - Nightcall',
        duration: 128,
        isPlaying: false,
        isSelected: false,
    };

    it('default', () => {
        mount(
            <AudioPlayer
                title={item.name}
                duration={item.duration}
                isPlaying={item.isPlaying}
                isSelected={item.isSelected}
            />,
        );

        cy.matchImageSnapshot();
    });

    it('isPlaying', () => {
        mount(<AudioPlayer title={item.name} duration={item.duration} isSelected={item.isSelected} isPlaying />);

        cy.matchImageSnapshot();
    });

    it('isSelected', () => {
        mount(<AudioPlayer title={item.name} duration={item.duration} isPlaying={item.isPlaying} isSelected />);

        cy.matchImageSnapshot();
    });
});
