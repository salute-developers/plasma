import React, { forwardRef } from 'react';
import cls from 'classnames';
import { Modal as CoreModal, withBetaConfig } from '@salutejs/plasma-new-hope/beta';
import type { ModalProps as CoreModalProps } from '@salutejs/plasma-new-hope/beta';

import { modalConfigurations } from './Modal.config';
import type { ModalAppearance, ModalVariationProps } from './Modal.config';

type ModalConfiguration = typeof modalConfigurations[ModalAppearance];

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
        _betaConfig: ModalConfiguration;
        _runtimeProps?: ModalConfiguration['runtimeProps'];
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

/**
 * Модальное окно с управляемой видимостью и тремя пресетами кнопки закрытия.
 */
export const Modal = withBetaConfig(RuntimeModalAdapter, modalConfigurations) as Pick<
    ModalComponent,
    keyof ModalComponent
> & {
    <Appearance extends ModalAppearance = ModalDefaultAppearance>(
        props: ModalPropsByAppearance<Appearance> & React.RefAttributes<HTMLDivElement>,
    ): ReturnType<ModalComponent>;
};
