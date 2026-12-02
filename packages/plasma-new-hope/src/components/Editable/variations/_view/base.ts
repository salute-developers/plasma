import { css } from 'styled-components';

import { tokens } from '../../Editable.tokens';
import { EditButton } from '../../Editable.styles';

export const base = css`
    ${EditButton} {
        color: var(${tokens.editButtonColor});
    }

    &:hover > ${EditButton} {
        color: var(${tokens.editButtonColorHover});
    }
`;
