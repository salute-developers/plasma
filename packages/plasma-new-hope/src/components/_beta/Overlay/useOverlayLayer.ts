import { useEffect } from 'react';

import { safeUseId } from '../../../utils/react';

import { useOverlayContext } from './OverlayProvider';

export type OverlayMode = 'standalone' | 'managed';

type UseOverlayLayerParams = {
    type: string;
    active: boolean;
};

export const useOverlayLayer = ({ type, active }: UseOverlayLayerParams) => {
    const context = useOverlayContext();
    const id = safeUseId();
    const manager = context?.manager;

    useEffect(() => {
        if (!manager || !active) {
            return;
        }

        manager.register({ id, type });

        return () => manager.unregister(id);
    }, [manager, active, id, type]);

    const mode: OverlayMode = context ? 'managed' : 'standalone';

    return {
        mode,
        host: context?.host ?? null,
        ready: !context || Boolean(context.host),
    };
};
