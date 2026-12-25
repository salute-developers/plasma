import React, { forwardRef } from 'react';
import cls from 'classnames';
import { Modal as CoreModal, withBetaConfig } from '@salutejs/plasma-new-hope/beta';
import type { ModalProps as CoreModalProps } from '@salutejs/plasma-new-hope/beta';

import { modalConfigurations } from './Modal.config';
import type { ModalAppearance, ModalVariationProps } from './Modal.config';

type ModalConfiguration = typeof modalConfigurations[ModalAppearance];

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

export type ModalProps = Omit<CoreModalProps, '_runtimeProps'> & ModalVariationProps;

/**
 * Модальное окно с управляемой видимостью и тремя пресетами кнопки закрытия.
 */
export const Modal = withBetaConfig(RuntimeModalAdapter, modalConfigurations) as React.ForwardRefExoticComponent<
    React.PropsWithoutRef<ModalProps> & React.RefAttributes<HTMLDivElement>
>;
