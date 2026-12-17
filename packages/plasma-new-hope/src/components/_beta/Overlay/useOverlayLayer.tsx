import React, { createContext, useContext, useEffect, useRef } from 'react';
import type { ReactNode } from 'react';

import { safeUseId } from '../../../utils/react';

import { useOverlayContext } from './OverlayProvider';
import { acquirePageScrollLock, releasePageScrollLock } from './pageScrollLock';
import type { OverlayCloseReason } from './OverlayManager';

export type OverlayMode = 'standalone' | 'managed';

const OverlayLayerIdContext = createContext<string | null>(null);

type UseOverlayLayerParams = {
    type: string;
    opened: boolean;
    onCloseRequest: (reason: OverlayCloseReason) => void;
    /**
     * Группа замещения. Без неё слой не закрывает другие и сам не закрывается при их открытии.
     */
    group?: string;
    /**
     * Блокировать прокрутку страницы, пока слой открыт.
     * @default false
     */
    lockScroll?: boolean;
};

type OverlayLayerProviderProps = {
    id: string;
    children?: ReactNode;
};

/** Передаёт id слоя потомкам, чтобы вложенный overlay получил ownerId. */
export const OverlayLayerProvider = ({ id, children }: OverlayLayerProviderProps) => (
    <OverlayLayerIdContext.Provider value={id}>{children}</OverlayLayerIdContext.Provider>
);

export const useOverlayLayer = ({ type, opened, group, lockScroll = false, onCloseRequest }: UseOverlayLayerParams) => {
    const context = useOverlayContext();
    const ownerId = useContext(OverlayLayerIdContext) ?? undefined;
    const id = safeUseId();
    const manager = context?.manager;

    const onCloseRequestRef = useRef(onCloseRequest);
    onCloseRequestRef.current = onCloseRequest;

    // Регистрация слоя
    useEffect(() => {
        if (!manager || !opened) {
            return;
        }

        manager.register({
            id,
            type,
            group,
            ownerId,
            onCloseRequest: (reason) => onCloseRequestRef.current(reason),
        });

        return () => manager.unregister(id);
    }, [opened]);

    // Блокировка прокрутки страницы
    useEffect(() => {
        if (!opened || !lockScroll) {
            return;
        }

        if (manager) {
            manager.acquireScrollLock(id);

            return () => manager.releaseScrollLock(id);
        }

        acquirePageScrollLock();

        return () => releasePageScrollLock();
    }, [opened, lockScroll]);

    const mode: OverlayMode = context ? 'managed' : 'standalone';

    return {
        mode,
        layerId: id,
        host: context?.host ?? null,
    };
};
