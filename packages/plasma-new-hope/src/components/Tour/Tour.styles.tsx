import styled from 'styled-components';
import { CSSProperties } from 'react';

import { privateTokens, tokens } from './Tour.tokens';

const defaultMaskColor = `var(${tokens.overlayColor})`;
const maskShadow = `0 0 0 9999px var(${privateTokens.maskColor})`;

/*
 NOTE: Без позиционирования z-index не применяется, и оверлей оказывается под элементами с z-index > 0
*/
export const MaskContainer = styled.div<{ zIndex: CSSProperties['zIndex'] }>`
    position: fixed;
    z-index: ${({ zIndex }) => zIndex};
`;

export const Mask = styled.div`
    position: fixed;
    inset: 0;
    pointer-events: all;
`;

export const Highlight = styled.div<{
    overlayColor?: CSSProperties['color'];
    borderRadius?: CSSProperties['borderRadius'] | null;
    disableTransition?: boolean;
    withOverlay?: boolean;
}>`
    ${privateTokens.maskColor}: ${({ overlayColor }) => overlayColor || defaultMaskColor};
    position: fixed;
    background: transparent;
    border-radius: ${({ borderRadius }) => borderRadius ?? 0};
    box-shadow: ${({ withOverlay }) => (withOverlay ? maskShadow : 'none')};
    pointer-events: none;

    /* stylelint-disable */
    transition: ${({ disableTransition }) =>
        disableTransition
            ? 'none'
            : 'left 0.3s cubic-bezier(0.4, 0, 0.2, 1), top 0.3s cubic-bezier(0.4, 0, 0.2, 1), width 0.3s cubic-bezier(0.4, 0, 0.2, 1), height 0.3s cubic-bezier(0.4, 0, 0.2, 1), border-radius 0.3s cubic-bezier(0.4, 0, 0.2, 1)'};
    /* stylelint-enable */
`;

export const TourPortal = styled.div`
    outline: none;
`;
