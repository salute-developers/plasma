import styled from 'styled-components';
import { IconDisclosureDownCentered } from 'src/components/_Icon';
import { applyEllipsis } from 'src/mixins';

import { tokens } from '../../NavigationRail.tokens';

export const StyledSection = styled.div`
    display: flex;
    flex-direction: column;
`;

export const SectionHeader = styled.div`
    display: flex;
    flex-direction: row;
    padding: var(${tokens.sectionPadding});
    gap: var(${tokens.sectionHeaderGap});
    align-items: center;
    cursor: pointer;
    box-sizing: border-box;
    height: var(${tokens.sectionHeaderHeight});
    min-width: var(${tokens.sidebarWidthClosed});

    color: var(${tokens.sectionColor});
    font-size: var(${tokens.sectionFontSize});
    font-family: var(${tokens.sectionFontFamily});
    font-style: var(${tokens.sectionFontStyle});
    font-weight: var(${tokens.sectionFontWeight});
    line-height: var(${tokens.sectionLineHeight});
    letter-spacing: var(${tokens.sectionLetterSpacing});

    border-radius: var(${tokens.sectionBorderRadius});

    user-select: none;
`;

export const SectionDivider = styled.div`
    height: var(${tokens.dividerHeight});
    background: var(${tokens.dividerColor});
    margin: var(${tokens.dividerMargin}) 0;
`;

export const ArrowIcon = styled(IconDisclosureDownCentered)`
    width: var(${tokens.sectionIconSize});
    min-width: var(${tokens.sectionIconSize});
    height: var(${tokens.sectionIconSize});
    flex-shrink: 0;
`;

export const Label = styled.span`
    ${applyEllipsis()};
`;
