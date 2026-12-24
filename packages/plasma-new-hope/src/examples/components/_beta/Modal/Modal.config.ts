import sizeStyles from './config/Size.module.css';
import viewStyles from './config/View.module.css';

const styles = { size: sizeStyles, view: viewStyles };
const closePlacements = ['before', 'after'] as const;

export const modalConfigurations = {
    closeInner: {
        defaults: {
            appearance: 'closeInner',
            size: 'm',
            view: 'default',
            closePlacement: 'after',
            closeAlign: 'topAbsolute',
        },
        styles,
        meta: { closePlacements, closeAligns: ['topAbsolute', 'top', 'center'] },
    },
    closeOuter: {
        defaults: { size: 'm', view: 'default', closePlacement: 'after', closeAlign: 'top' },
        styles,
        meta: { closePlacements, closeAligns: ['top', 'center'] },
    },
    closeNone: {
        defaults: { size: 'm', view: 'default' },
        styles,
        meta: { closePlacements: [], closeAligns: [] },
    },
} as const;

export type ModalAppearance = keyof typeof modalConfigurations;
export type ModalVariationProps = {
    size?: 'm';
    view?: 'default';
};
