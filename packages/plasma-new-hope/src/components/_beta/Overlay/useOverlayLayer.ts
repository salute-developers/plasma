import { useEffect, useRef } from 'react';

import { safeUseId } from '../../../utils/react';

import { useOverlayContext } from './OverlayProvider';

export type OverlayMode = 'standalone' | 'managed';

type UseOverlayLayerParams = {
    type: string;
    active: boolean;
    onCloseRequest: () => void;
    /**
     * Группа замещения. Без неё слой не закрывает другие и сам не закрывается при их открытии.
     */
    group?: string;
};

export const useOverlayLayer = ({ type, active, group, onCloseRequest }: UseOverlayLayerParams) => {
    const context = useOverlayContext();
    const id = safeUseId();
    const manager = context?.manager;

    const onCloseRequestRef = useRef(onCloseRequest);
    onCloseRequestRef.current = onCloseRequest;

    useEffect(() => {
        if (!manager || !active) {
            return;
        }

        manager.register({
            id,
            type,
            group,
            onCloseRequest: () => onCloseRequestRef.current(),
        });

        return () => manager.unregister(id);
    }, [manager, active, id, type, group]);

    const mode: OverlayMode = context ? 'managed' : 'standalone';

    return {
        mode,
        host: context?.host ?? null,
        ready: !context || Boolean(context.host),
    };
};
