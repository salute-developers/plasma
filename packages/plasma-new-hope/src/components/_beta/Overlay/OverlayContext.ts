import { createContext, useContext } from 'react';

import type { OverlayManager } from './OverlayManager';

type OverlayContextValue = {
    manager: OverlayManager;
    host: HTMLElement | null;
    messageHost: HTMLElement | null;
    topModalId: string | undefined;
    closeLabel?: string;
};

export const OverlayContext = createContext<OverlayContextValue | null>(null);

export const useOverlayContext = () => useContext(OverlayContext);

export const useOverlayCloseLabel = () => useOverlayContext()?.closeLabel || 'Закрыть';
