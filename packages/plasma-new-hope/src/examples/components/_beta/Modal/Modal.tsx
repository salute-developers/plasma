import React, { forwardRef } from 'react';
import cls from 'classnames';

import { withBetaConfig } from '../../../../engines';
import { Modal as CoreModal } from '../../../../components/_beta/Modal';
import type { ModalProps as CoreModalProps } from '../../../../components/_beta/Modal';

import { modalConfigurations } from './Modal.config';
import type { ModalAppearance, ModalVariationProps } from './Modal.config';

type ModalDefaultAppearance = typeof modalConfigurations.closeInner.defaults.appearance;

type ModalConfigurationProps<Appearance extends ModalAppearance> = {
    closePlacement?: typeof modalConfigurations[Appearance]['meta']['closePlacements'][number];
    closeAlign?: typeof modalConfigurations[Appearance]['meta']['closeAlignments'][number];
} & (Appearance extends ModalDefaultAppearance ? { appearance?: Appearance } : { appearance: Appearance });

type ModalStructureProps = {
    [Appearance in ModalAppearance]: ModalConfigurationProps<Appearance>;
};

type RuntimeModalProps = CoreModalProps &
    Required<ModalVariationProps> & {
        _betaConfig: typeof modalConfigurations[ModalAppearance];
    };

const RuntimeModalAdapter = forwardRef<HTMLDivElement, RuntimeModalProps>(
    ({ _betaConfig, appearance: _, size, view, className, ...rest }, ref) => {
        const { styles } = _betaConfig;

        return <CoreModal {...rest} ref={ref} className={cls(styles.size[size], styles.view[view], className)} />;
    },
);

type ModalPropsByAppearance<Appearance extends ModalAppearance> = Omit<
    CoreModalProps,
    'closePlacement' | 'closeAlign' | '_runtimeProps'
> &
    ModalVariationProps<Appearance> &
    ModalStructureProps[Appearance];

export type ModalProps = ModalPropsByAppearance<ModalAppearance>;

// Сохраняем поля forwardRef и выводим допустимые значения пропсов в JSX по выбранному appearance.
type ModalComponent = React.ForwardRefExoticComponent<ModalProps & React.RefAttributes<HTMLDivElement>>;

export const Modal = withBetaConfig(RuntimeModalAdapter, modalConfigurations) as Pick<
    ModalComponent,
    keyof ModalComponent
> & {
    <Appearance extends ModalAppearance = ModalDefaultAppearance>(
        props: ModalPropsByAppearance<Appearance> & React.RefAttributes<HTMLDivElement>,
    ): ReturnType<ModalComponent>;
};
