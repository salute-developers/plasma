import React, { forwardRef } from 'react';

import { Toast as CoreToast } from '../../../../components/_beta/Toast';
import type { ToastProps } from '../../../../components/_beta/Toast';

export const Toast = forwardRef<HTMLDivElement, ToastProps>((props, ref) => <CoreToast ref={ref} {...props} />);
