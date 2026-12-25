import sizeStyles from './config/Size.module.css';
import viewStyles from './config/View.module.css';

const styles = { size: sizeStyles, view: viewStyles };
export const modalConfigurations = {
    closeInner: {
        defaults: {
            appearance: 'closeInner',
            size: 'm',
            view: 'default',
        },
        styles,
        runtimeProps: { closePosition: 'inner', closePlacement: 'after', closeAlign: 'topAbsolute' },
    },
    closeOuter: {
        defaults: { size: 'm', view: 'default' },
        styles,
        runtimeProps: { closePosition: 'outer', closePlacement: 'after', closeAlign: 'top' },
    },
    closeNone: {
        defaults: { size: 'm', view: 'default' },
        styles,
        runtimeProps: { closePosition: 'none', closePlacement: 'after', closeAlign: 'topAbsolute' },
    },
} as const;

export type ModalAppearance = keyof typeof modalConfigurations;
export type ModalVariationProps = {
    appearance?: ModalAppearance;
    size?: 'm';
    view?: 'default';
};
