import React, { forwardRef } from 'react';
import cls from 'classnames';

import { withBetaConfig } from '../../../../engines';
import { Modal as CoreModal } from '../../../../components/_beta/Modal';
import type { ModalProps as CoreModalProps } from '../../../../components/_beta/Modal';

import { modalConfigurations } from './Modal.config';
import type { ModalAppearance, ModalVariationProps } from './Modal.config';

type RuntimeModalProps = CoreModalProps &
    Required<ModalVariationProps> & {
        _betaConfig: typeof modalConfigurations[ModalAppearance];
        _runtimeProps?: undefined;
    };

const RuntimeModalAdapter = forwardRef<HTMLDivElement, RuntimeModalProps>(
    ({ _betaConfig, _runtimeProps, size, view, className, ...rest }, ref) => {
        const { styles } = _betaConfig;

        return <CoreModal {...rest} ref={ref} className={cls(styles.size[size], styles.view[view], className)} />;
    },
);

export type ModalProps = CoreModalProps & ModalVariationProps;

export const Modal = withBetaConfig(RuntimeModalAdapter, modalConfigurations) as React.ForwardRefExoticComponent<
    React.PropsWithoutRef<ModalProps> & React.RefAttributes<HTMLDivElement>
>;
