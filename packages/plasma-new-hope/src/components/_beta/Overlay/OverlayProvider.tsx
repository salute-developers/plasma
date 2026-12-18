import React, { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';

import { safeUseId } from '../../../utils/react';

import { OverlayManager } from './OverlayManager';

export const OVERLAY_HOST_ID = 'overlay-host';

/** Базовый z-index хоста: Managed-слои внутри него упорядочиваются DOM, не своими z-index. */
export const DEFAULT_OVERLAY_HOST_Z_INDEX = 9000;

type OverlayContextValue = {
    manager: OverlayManager;
    host: HTMLElement | null;
};

const OverlayContext = createContext<OverlayContextValue | null>(null);

export const useOverlayContext = () => useContext(OverlayContext);

export type OverlayProviderProps = {
    children?: ReactNode;
    /**
     * CSS z-index контейнера порталов.
     * Нужен, чтобы Managed-слои не оказывались под элементами страницы с положительным z-index.
     * @default 9000
     */
    zIndex?: number;
};

/**
 * Каждый экземпляр создаёт свою область координации: отдельный менеджер и хост в `body`.
 * Независимые провайдеры не образуют общий стек и не переиспользуют чужой хост.
 */
export const OverlayProvider = ({ children, zIndex = DEFAULT_OVERLAY_HOST_Z_INDEX }: OverlayProviderProps) => {
    const [manager] = useState(() => new OverlayManager());
    const [host, setHost] = useState<HTMLElement | null>(null);
    const hostId = `${OVERLAY_HOST_ID}-${safeUseId()}`;

    return (
        <OverlayContext.Provider value={{ manager, host }}>
            {children}
            {typeof document !== 'undefined' &&
                createPortal(<div id={hostId} ref={setHost} style={{ zIndex }} />, document.body)}
        </OverlayContext.Provider>
    );
};
