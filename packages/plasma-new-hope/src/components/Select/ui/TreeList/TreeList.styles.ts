import styled from 'styled-components';
import { SelectProps } from 'src/components/Select';

import { constants, tokens, classes } from '../../Select.tokens';
import { getListMaxHeight } from '../../utils';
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

export const ScrollContainer = styled.div<{
    listMaxHeight?: SelectProps['listMaxHeight'];
}>`
    max-height: ${({ listMaxHeight }) => getListMaxHeight(listMaxHeight ? String(listMaxHeight) : undefined)};
    overflow-x: hidden;
    overflow-y: auto;
    ${scrollbar}
    border-radius: calc(var(${tokens.borderRadius}) - 0.125rem - var(${tokens.dropdownBorderWidth}, 0rem));
`;
