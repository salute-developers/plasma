import React from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

import { DEFAULT_OVERLAY_HOST_Z_INDEX, OVERLAY_HOST_ID, OverlayProvider } from '../OverlayProvider';

describe('OverlayProvider', () => {
    it('assigns default z-index to the portal host', async () => {
        await render(
            <OverlayProvider>
                <span>child</span>
            </OverlayProvider>,
        );

        const host = document.querySelector<HTMLElement>(`[id^="${OVERLAY_HOST_ID}-"]`);

        expect(host).not.toBeNull();
        expect(host?.style.zIndex).toBe(String(DEFAULT_OVERLAY_HOST_Z_INDEX));
    });

    it('applies custom zIndex to the portal host', async () => {
        await render(
            <OverlayProvider zIndex={42}>
                <span>child</span>
            </OverlayProvider>,
        );

        const host = document.querySelector<HTMLElement>(`[id^="${OVERLAY_HOST_ID}-"]`);

        expect(host?.style.zIndex).toBe('42');
    });
});
