import { useCallback, useLayoutEffect, useRef } from 'react';

import { hideToast, showToast } from './Toast';
import type { ShowToastOptions } from './Toast';

export const useDemoToast = () => {
    const toastIds = useRef(new Set<string>());

    const show = (message: string, options: ShowToastOptions) => {
        toastIds.current.add(showToast(message, options));
    };

    const hide = useCallback(() => {
        toastIds.current.forEach(hideToast);
        toastIds.current.clear();
    }, []);

    // Закрываем сообщения до того, как Standalone подхватит очередь после ухода провайдера.
    useLayoutEffect(() => hide, [hide]);

    return { show, hide };
};
