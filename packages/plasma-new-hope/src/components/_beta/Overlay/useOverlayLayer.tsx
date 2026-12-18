import React, { createContext, useCallback, useContext, useEffect, useRef } from 'react';
import type { ReactNode } from 'react';

import { safeUseId } from '../../../utils/react';

import { useOverlayContext } from './OverlayProvider';
import { acquireModalIsolation } from './modalIsolation';
import type { ModalIsolation } from './modalIsolation';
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
    /**
     * Модальный слой: всё вне его корня недоступно (`inert`), пока он открыт.
     * @default false
     */
    modal?: boolean;
};

type OverlayLayerProviderProps = {
    id: string;
    children?: ReactNode;
};

/** Передаёт id слоя потомкам, чтобы вложенный overlay получил ownerId. */
export const OverlayLayerProvider = ({ id, children }: OverlayLayerProviderProps) => (
    <OverlayLayerIdContext.Provider value={id}>{children}</OverlayLayerIdContext.Provider>
);

export const useOverlayLayer = ({
    type,
    opened,
    group,
    lockScroll = false,
    modal = false,
    onCloseRequest,
}: UseOverlayLayerParams) => {
    const context = useOverlayContext();
    const ownerId = useContext(OverlayLayerIdContext) ?? undefined;
    const id = safeUseId();
    const manager = context?.manager;

    const onCloseRequestRef = useRef(onCloseRequest);
    onCloseRequestRef.current = onCloseRequest;

    const rootRef = useRef<HTMLElement | null>(null);
    const isolationRef = useRef<ModalIsolation | null>(null);

    const setRoot = useCallback((root: HTMLElement | null) => {
        rootRef.current = root;

        if (manager) {
            manager.setLayerRoot(id, root);
            return;
        }

        isolationRef.current?.update();
    }, []);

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
            modal,
            root: rootRef.current,
            onCloseRequest: (reason) => onCloseRequestRef.current(reason),
        });

        return () => manager.unregister(id);
    }, [opened]);

    // Изоляция фона в Standalone; в Managed ей управляет менеджер
    useEffect(() => {
        if (manager || !opened || !modal) {
            return;
        }

        const isolation = acquireModalIsolation(() => (rootRef.current ? [rootRef.current] : []));
        isolationRef.current = isolation;

        return () => {
            isolation.release();
            isolationRef.current = null;
        };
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
        ownerId,
        /** Ref-колбэк для DOM-корня слоя. Модальный слой передаёт узел своего портала. */
        setRoot,
        // null, пока хост OverlayProvider не смонтирован — FloatingPortal ждёт root === null
        host: context?.host ?? null,
    };
};
