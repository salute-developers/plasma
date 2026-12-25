import { css } from '@salutejs/plasma-new-hope/styled-components';
import { viewContainer } from '@sddsjs/plasma_b2c';

export const config = {
    variations: {
        view: {
            onDark: css`
                ${viewContainer.dark}
            `,
            onLight: css`
                ${viewContainer.light}
            `,
        },
    },
};
