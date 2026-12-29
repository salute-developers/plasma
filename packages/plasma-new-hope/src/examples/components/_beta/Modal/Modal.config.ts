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
        },
        styles,
        runtimeProps: { closePosition: 'inner' },
        meta: {
            closePlacements,
            closeAlignments: ['topAbsolute', 'top', 'center'],
        },
    },
    closeOuter: {
        defaults: { size: 'm', view: 'default' },
        styles,
        runtimeProps: { closePosition: 'outer' },
        meta: {
            closePlacements,
            closeAlignments: ['top', 'center'],
        },
    },
    closeNone: {
        defaults: { size: 'm', view: 'default' },
        styles,
        runtimeProps: { closePosition: 'none' },
        meta: {
            closePlacements: [],
            closeAlignments: [],
        },
    },
} as const;

export type ModalAppearance = keyof typeof modalConfigurations;
export type ModalVariationProps<Appearance extends ModalAppearance = ModalAppearance> = {
    appearance?: Appearance;
    size?: 'm';
    view?: 'default';
};
