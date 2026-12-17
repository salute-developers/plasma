import React, { forwardRef } from 'react';

import { Modal as CoreModal } from '../../../../components/_beta/Modal';
import type { ModalProps } from '../../../../components/_beta/Modal';

export const Modal = forwardRef<HTMLDivElement, ModalProps>((props, ref) => <CoreModal ref={ref} {...props} />);
