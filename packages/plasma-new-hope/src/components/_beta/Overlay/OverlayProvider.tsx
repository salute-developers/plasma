import React, { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';

import { safeUseId } from '../../../utils/react';

import { MessageViewports } from './messages/MessageViewports';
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
    /** Локализованные подписи встроенных элементов управления. */
    labels?: { close?: string };
};

/**
 * Создаёт область координации: менеджер и хост в `body`.
 * На странице должен быть один глобальный `OverlayProvider`. Множественные провайдеры не используйте.
 */
export const OverlayProvider = ({ children, zIndex = DEFAULT_OVERLAY_HOST_Z_INDEX, labels }: OverlayProviderProps) => {
    const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null);
    const [topModalId, setTopModalId] = useState<string>();
    const [manager] = useState(() => new OverlayManager(setTopModalId));
    const [host, setHost] = useState<HTMLElement | null>(null);
    const [messageHost, setMessageHost] = useState<HTMLElement | null>(null);
    const hostId = `${OVERLAY_HOST_ID}-${safeUseId()}`;

    useEffect(() => {
        setPortalTarget(document.body);
    }, []);

    return (
        <OverlayContext.Provider value={{ manager, host, messageHost, topModalId, closeLabel: labels?.close }}>
            {/* Viewport регистрируются до layout-эффектов потомков, которые могут показать сообщение. */}
            <MessageViewports host={messageHost} />
            {children}
            {portalTarget &&
                createPortal(
                    <div id={hostId} ref={setHost} style={{ position: 'relative', zIndex }}>
                        <div ref={setMessageHost} style={{ display: 'contents' }} />
                    </div>,
                    portalTarget,
                )}
        </OverlayContext.Provider>
    );
};
