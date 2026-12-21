import React, { forwardRef } from 'react';

import { Notification as CoreNotification } from '../../../../components/_beta/Notification';
import type { NotificationProps } from '../../../../components/_beta/Notification';

export const Notification = forwardRef<HTMLDivElement, NotificationProps>((props, ref) => (
    <CoreNotification ref={ref} {...props} />
));
