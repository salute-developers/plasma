import React, { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';

import { safeUseId } from '../../../utils/react';

import { OverlayManager } from './OverlayManager';

export const OVERLAY_HOST_ID = 'plasma-overlay-host';

type OverlayContextValue = {
    manager: OverlayManager;
    host: HTMLElement | null;
};

const OverlayContext = createContext<OverlayContextValue | null>(null);

export const useOverlayContext = () => useContext(OverlayContext);

export type OverlayProviderProps = {
    children?: ReactNode;
};

/**
 * Каждый экземпляр создаёт свою область координации: отдельный менеджер и хост в `body`.
 * Независимые провайдеры не образуют общий стек и не переиспользуют чужой хост.
 */
export const OverlayProvider = ({ children }: OverlayProviderProps) => {
    const [manager] = useState(() => new OverlayManager());
    const [host, setHost] = useState<HTMLElement | null>(null);
    const hostId = `${OVERLAY_HOST_ID}-${safeUseId()}`;

    useEffect(() => {
        const element = document.createElement('div');
        element.id = hostId;
        document.body.appendChild(element);
        setHost(element);

        return () => {
            element.remove();
            setHost(null);
        };
    }, [hostId]);

    return <OverlayContext.Provider value={{ manager, host }}>{children}</OverlayContext.Provider>;
};
