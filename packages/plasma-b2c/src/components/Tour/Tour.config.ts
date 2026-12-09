import { tourTokens as tokens, css } from '@salutejs/plasma-new-hope/styled-components';
import { surfaceSolidCard } from '@salutejs/plasma-themes/tokens/plasma_b2c';

export const config = {
    defaults: {
        view: 'default',
        size: 's',
    },
    variations: {
        view: {
            default: css`
                ${tokens.tailColor}: ${surfaceSolidCard};
                ${tokens.overlayColor}: var(--inverse-overlay-soft, rgba(0, 0, 0, 0.45));
            `,
        },
        size: {
            s: css``,
        },
    },
};
