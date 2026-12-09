import { counterConfig, counterTokens } from 'src/components/Counter';
import styled from 'styled-components';
import { component, mergeConfig } from 'src/engines';
import { indicatorTokens, indicatorConfig } from 'src/components/Indicator';
import { linkConfig } from 'src/components/Link';
import { applyEllipsis } from 'src/mixins';

import { tokens } from '../../NavigationRail.tokens';

const mergedCounterConfig = mergeConfig(counterConfig);
const Counter = component(mergedCounterConfig);

const indicatorMergedConfig = mergeConfig(indicatorConfig);
const Indicator: React.FunctionComponent<React.HTMLAttributes<HTMLDivElement>> = component(
    indicatorMergedConfig,
) as never;

const mergedLinkConfig = mergeConfig(linkConfig);
export const Link = component(mergedLinkConfig);

export const ExtraCounter = styled(Counter)`
    margin: auto;

    ${counterTokens.background}: var(${tokens.counterBackground});
    ${counterTokens.color}: var(${tokens.counterColor});
    ${counterTokens.borderRadius}: var(${tokens.counterBorderRadius});
    ${counterTokens.height}: var(${tokens.counterHeight});
    ${counterTokens.padding}: var(${tokens.counterPadding});
    ${counterTokens.fontFamily}: var(${tokens.counterFontFamily});
    ${counterTokens.fontSize}: var(${tokens.counterFontSize});
    ${counterTokens.fontStyle}: var(${tokens.counterFontStyle});
    ${counterTokens.fontWeight}: var(${tokens.counterFontWeight});
    ${counterTokens.letterSpacing}: var(${tokens.counterLetterSpacing});
    ${counterTokens.lineHeight}: var(${tokens.counterLineHeight});
`;

export const StyledIndicator = styled(Indicator)`
    margin: auto;

    ${indicatorTokens.size}: var(${tokens.menuItemIndicatorSize});
    ${indicatorTokens.color}: var(${tokens.menuItemIndicatorColor});
`;

export const IconWrapper = styled.div`
    position: relative;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    width: var(${tokens.iconContainerSize});
    height: var(${tokens.iconContainerSize});
    overflow: visible;
`;

export const Icon = styled.div`
    margin: var(${tokens.iconMargin});
    display: flex;
    align-items: center;
    justify-content: center;
    width: var(${tokens.iconSize});
    height: var(${tokens.iconSize});

    div {
        width: var(${tokens.iconSize});
        height: var(${tokens.iconSize});
    }
`;

export const ContentLeftWrapper = styled.div`
    position: relative;
    flex-shrink: 0;
    width: var(${tokens.menuItemContentLeftSize});
    height: var(${tokens.menuItemContentLeftSize});
    overflow: visible;
`;

export const RightContentWrapper = styled.div`
    position: relative;
    height: var(${tokens.iconContainerSize});
    display: flex;
`;

export const Label = styled.span`
    ${applyEllipsis()};
`;
