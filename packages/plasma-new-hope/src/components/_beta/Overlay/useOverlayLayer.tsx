import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';

import { safeUseId } from '../../../utils/react';

import { useOverlayContext } from './OverlayContext';
import { acquireModalIsolation } from './modalIsolation';
import type { ModalIsolation } from './modalIsolation';
import { acquirePageScrollLock, releasePageScrollLock } from './pageScrollLock';
import type { OverlayCloseReason } from './OverlayManager';

export type OverlayMode = 'standalone' | 'managed';

type OverlayLayerOwner = {
    id: string;
    opened: boolean;
    /**
     * DOM-корень, куда потомок должен порталиться.
     * `undefined` — владелец корень не задаёт, вложенный портал идёт в портал родителя.
     * `null` — корень ещё не смонтирован, FloatingPortal ждёт узел.
     */
    portalRoot?: HTMLElement | null;
};

const OverlayLayerOwnerContext = createContext<OverlayLayerOwner | null>(null);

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
    /**
     * Закрывать слой по клику снаружи в Managed.
     * @default true
     */
    closeOnOutside?: boolean;
    /**
     * Получать необработанный Escape в Managed.
     * @default true
     */
    closeOnEscape?: boolean;
    /**
     * Закрывать немодальный слой при открытии модального в Managed.
     * @default true
     */
    closeOnModal?: boolean;
};

type OverlayLayerProviderProps = {
    id: string;
    opened?: boolean;
    portalRoot?: HTMLElement | null;
    children?: ReactNode;
};

/** Передаёт id слоя потомкам, чтобы вложенный overlay получил ownerId. Modal дополнительно отдаёт корень диалога. */
export const OverlayLayerProvider = ({ id, opened = true, portalRoot, children }: OverlayLayerProviderProps) => (
    <OverlayLayerOwnerContext.Provider value={{ id, opened, portalRoot }}>{children}</OverlayLayerOwnerContext.Provider>
);

/** Размонтирует вложенный overlay, пока владелец скрыт через keepMounted. */
export const OverlayOwnerGuard = ({ children }: { children: ReactNode }) => {
    const owner = useContext(OverlayLayerOwnerContext);
    const opened = owner?.opened !== false;
    const [mounted, setMounted] = useState(opened);

    // При повторном открытии сначала восстанавливаются блокировки владельца, затем монтируются потомки.
    useEffect(() => setMounted(opened), [opened]);

    return opened && mounted ? <>{children}</> : null;
};

export const useOverlayLayer = ({
    type,
    opened,
    group,
    lockScroll = false,
    modal = false,
    closeOnOutside = true,
    closeOnEscape = true,
    closeOnModal = true,
    onCloseRequest,
}: UseOverlayLayerParams) => {
    const context = useOverlayContext();
    const owner = useContext(OverlayLayerOwnerContext);
    const ownerId = owner?.id;
    const ownerPortalRoot = owner?.portalRoot;
    const id = safeUseId();
    const manager = context?.manager;

    const onCloseRequestRef = useRef(onCloseRequest);

    useEffect(() => {
        onCloseRequestRef.current = onCloseRequest;
    }, [onCloseRequest]);

    const rootRef = useRef<Element | null>(null);
    const referenceRef = useRef<Element | null>(null);
    const isolationRef = useRef<ModalIsolation | null>(null);

    const setRoot = useCallback((root: Element | null) => {
        rootRef.current = root;

        if (manager) {
            manager.setLayerRoot(id, root);
            return;
        }

        isolationRef.current?.update();
    }, []);

    const setReference = useCallback((reference: Element | null) => {
        referenceRef.current = reference;

        if (manager) {
            manager.setLayerReference(id, reference);
        }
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
            reference: referenceRef.current,
            closeOnOutside,
            closeOnEscape,
            closeOnModal,
            onCloseRequest: (reason) => onCloseRequestRef.current(reason),
        });

        return () => manager.unregister(id);
    }, [opened]);

    // Пока слой открыт, актуальные правила закрытия обновляются на месте
    useEffect(() => {
        if (!manager || !opened) {
            return;
        }

        manager.updateLayer(id, { closeOnOutside, closeOnEscape, closeOnModal });
    }, [opened, closeOnOutside, closeOnEscape, closeOnModal]);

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
        /** В Managed фокус можно включать после регистрации слоя и обновления inert. */
        isRegistered: !manager || manager.getLayers().some((layer) => layer.id === id),
        /** В Managed затемнение отображает только верхняя модалка. */
        isTopModal: !context || context.topModalId === id,
        ownerId,
        /** Корень диалога владельца. `undefined`, если владелец портал потомка не задаёт. */
        ownerPortalRoot,
        /** Ref-колбэк для DOM-зоны слоя. Модальный слой передаёт узел своего портала, остальные — окно. */
        setRoot,
        /** Ref-колбэк для источника слоя (target). */
        setReference,
        /** Managed: открыт ли над слоем слой, который сначала закроется кликом снаружи. */
        hasOutsideLayerAbove: () => manager?.hasOutsideLayerAbove(id) ?? false,
        // null, пока хост OverlayProvider не смонтирован — FloatingPortal ждёт root === null
        host: context?.host ?? null,
    };
};
