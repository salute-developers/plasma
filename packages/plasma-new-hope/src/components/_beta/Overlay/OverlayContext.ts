import { createContext, useContext } from 'react';

import type { OverlayManager } from './OverlayManager';

type OverlayContextValue = {
    manager: OverlayManager;
    host: HTMLElement | null;
    topModalId: string | undefined;
};

export const OverlayContext = createContext<OverlayContextValue | null>(null);

export const useOverlayContext = () => useContext(OverlayContext);
