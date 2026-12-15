import styled from 'styled-components';

import { constants, tokens, classes, privateTokens } from '../../Select.tokens';
import { scrollbar } from '../../Select.styles';

export const ListWrapper = styled.div`
    width: 100%;
    padding: calc(var(${tokens.padding}) + var(${tokens.dropdownBorderWidth}, 0rem));
    border-radius: var(${tokens.borderRadius});
    box-sizing: border-box;
    background: var(${tokens.dropdownBackgroundColor}, var(${constants.background}));
    box-shadow: ${constants.boxShadow},
        inset 0 0 0 var(${tokens.dropdownBorderWidth}, 0rem) var(${tokens.dropdownBorderColor}, transparent);

    .${classes.emptyStateWrapper} {
        box-shadow: none;
    }
`;

export const ScrollContainer = styled.div`
    max-height: var(${privateTokens.availableHeight}, 100vh);
    overflow-x: hidden;
    overflow-y: auto;
    ${scrollbar}
    border-radius: calc(var(${tokens.borderRadius}) - 0.125rem - var(${tokens.dropdownBorderWidth}, 0rem));
`;
