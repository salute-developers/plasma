export const classes = {
    modalOverlay: 'sdds-core-modal-overlay',
    modalRoot: 'sdds-core-modal-root',
    modalSurface: 'sdds-core-modal-surface',
    modalContent: 'sdds-core-modal-content',
    modalCloseButton: 'sdds-core-modal-close-button',
    modalCloseIcon: 'sdds-core-modal-close-icon',
};

export const tokens = {
    /** @styleType dimension */
    width: '--sdds-core-modal-width',
    /** @styleType dimension */
    padding: '--sdds-core-modal-padding',
    /** @styleType dimension */
    borderRadius: '--sdds-core-modal-border-radius',
    /** @styleType dimension */
    closeIconSize: '--sdds-core-modal-close-icon-size',
    /** @styleType dimension */
    closeIconGap: '--sdds-core-modal-close-icon-gap',
    /** @styleType dimension */
    closeIconOffset: '--sdds-core-modal-close-icon-offset',
    /** @styleType color */
    backgroundColor: '--sdds-core-modal-background-color',
    /** @styleType color */
    backgroundOverlayColor: '--sdds-core-modal-background-overlay-color',
    /** @styleType color */
    backdropColor: '--sdds-core-modal-backdrop-color',
    /** @styleType color */
    color: '--sdds-core-modal-color',
    /** @styleType color */
    closeIconColor: '--sdds-core-modal-close-icon-color',
    /** @styleType color */
    closeIconColorHover: '--sdds-core-modal-close-icon-color-hover',
    /** @styleType color */
    closeIconColorActive: '--sdds-core-modal-close-icon-color-active',
};

export const runtimeProps = {
    /** @styleType enum @styleValues inner outer none @styleDefault inner */
    closePosition: 'closePosition',
    /** @styleType enum @styleValues before after @styleDefault after */
    closePlacement: 'closePlacement',
    /** @styleType enum @styleValues topAbsolute top center @styleDefault topAbsolute */
    closeAlign: 'closeAlign',
};
