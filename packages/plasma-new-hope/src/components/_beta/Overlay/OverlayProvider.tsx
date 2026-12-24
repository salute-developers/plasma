import React, { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';

import { safeUseId } from '../../../utils/react';
import { ToastViewport } from '../Toast/ToastViewport';

import { OverlayContext } from './OverlayContext';
import { OverlayManager } from './OverlayManager';

export const OVERLAY_HOST_ID = 'overlay-host';

/** Базовый z-index хоста: Managed-слои внутри него упорядочиваются DOM, не своими z-index. */
export const DEFAULT_OVERLAY_HOST_Z_INDEX = 9000;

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
 * Создаёт область координации: менеджер и хост в `body`.
 * На странице должен быть один глобальный `OverlayProvider`. Множественные провайдеры не используйте.
 */
export const OverlayProvider = ({ children, zIndex = DEFAULT_OVERLAY_HOST_Z_INDEX }: OverlayProviderProps) => {
    const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null);
    const [topModalId, setTopModalId] = useState<string>();
    const [manager] = useState(() => new OverlayManager(setTopModalId));
    const [host, setHost] = useState<HTMLElement | null>(null);
    const hostId = `${OVERLAY_HOST_ID}-${safeUseId()}`;

    useEffect(() => {
        setPortalTarget(document.body);
    }, []);

    return (
        <OverlayContext.Provider value={{ manager, host, topModalId }}>
            {/* ToastViewport регистрируется до layout-эффектов потомков, которые могут вызвать showToast. */}
            <ToastViewport host={host} />
            {children}
            {portalTarget &&
                createPortal(<div id={hostId} ref={setHost} style={{ position: 'relative', zIndex }} />, portalTarget)}
        </OverlayContext.Provider>
    );
};
