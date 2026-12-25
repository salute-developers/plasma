import styled from 'styled-components';
import { segmentTokens, bodyXS } from '@salutejs/plasma-new-hope/styled-components';
import {
    bodyM,
    textParagraph,
    textParagraphActive,
    textParagraphHover,
    textSecondary,
    textSecondaryActive,
    textTertiary,
} from '@sddsjs/plasma_b2c';

import { AccordionItem } from '../../Accordion';
import { SegmentItem } from '../../Segment/Segment';

export const ColorTokensWrapper = styled.div`
    padding-top: 1.5rem;
    width: 100%;
`;

export const SubthemeSwitcher = styled.div`
    margin: -0.5rem auto 2.5rem auto;
    width: fit-content;

    position: relative;

    &:before {
        content: 'Подтема';
        position: absolute;
        top: 50%;
        transform: translate(-100%, -50%);
        left: -0.75rem;
        color: ${textTertiary};

        ${bodyXS};
    }
`;

export const StyledSegmentItem = styled(SegmentItem)`
    ${segmentTokens.itemHeight}: 1.75rem;
    ${segmentTokens.itemPilledPadding}: 0.375rem 0.5rem;
`;

export const AccordionInfo = styled.div`
    display: grid;
    grid-template-columns: 16.75rem 9.938rem 2.375rem 3.813rem 9.313rem;
    grid-column-gap: 1.5rem;

    font-family: ${bodyM.fontFamily};
    font-size: ${bodyM.fontSize};
    font-style: ${bodyM.fontStyle};
    font-weight: ${bodyM.fontWeight};
    letter-spacing: ${bodyM.letterSpacing};
    line-height: ${bodyM.lineHeight};
`;

export const Subcategory = styled.div`
    color: ${textSecondary};
`;

export const ColumnTitle = styled.div`
    color: ${textTertiary};
    transition: opacity 0.2s;

    &.color {
        display: flex;
        align-items: center;
        gap: 2.5rem;
    }

    &.hex {
        padding-left: 3.75rem;
    }
`;

export const StyledAccordionItem = styled(AccordionItem)`
    --plasma-accordion-item-padding: 0;
    --plasma-accordion-item-padding-vertical: 0;

    border-bottom: unset;
    width: 50.375rem;

    div > div > div > svg {
        color: ${textSecondary};
    }

    .accordion-item-body {
        margin-bottom: 2.375rem;
        padding-top: 0.125rem;
        transition: margin-bottom 0.2s, padding-top 0.2s;
    }

    [aria-expanded] {
        margin-bottom: 1rem;
    }

    [aria-expanded='false'] {
        margin-bottom: 1.125rem;

        ${AccordionInfo} ${ColumnTitle} {
            opacity: 0;
        }
    }

    [aria-expanded='false'] + div > .accordion-item-body {
        margin: 0;
        padding: 0;
    }
`;

export const TokenInfoWrapper = styled.div`
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    margin-top: -0.125rem;
`;

export const ColorTokenDataWrapper = styled.div`
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
`;

export const StateDataWrapper = styled.div`
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    margin-bottom: 0.75rem;
`;

export const OpacityPart = styled.span`
    color: ${textSecondary};
    padding-left: 0.125rem;
`;

export const TokenInfo = styled.div`
    color: ${textParagraph};

    cursor: default;

    &.copy {
        cursor: copy;
    }

    &.color {
        display: flex;
        align-items: center;
        gap: 2.5rem;
    }

    &.hex {
        padding-left: 3.75rem;
    }

    &.no-interaction {
        text-align: right;
    }

    &:not(.no-interaction):hover {
        color: ${textParagraphHover};

        ${OpacityPart} {
            color: ${textParagraphHover};
        }
    }

    &:not(.no-interaction):active {
        color: ${textParagraphActive};

        ${OpacityPart} {
            color: ${textSecondaryActive};
        }
    }

    &.state {
        padding-left: 1.5rem;
        color: ${textSecondary};

        &:hover {
            color: ${textSecondary};
        }

        &:active {
            color: ${textSecondaryActive};
        }
    }
`;

export const ColorCircle = styled.div<{ background?: string; disableShadow?: boolean }>`
    width: 1.25rem;
    height: 1.25rem;
    border-radius: 50%;

    background: ${(props) => props.background || 'transparent'};
    box-shadow: ${(props) => (props.disableShadow ? 'none' : 'inset 0px 0px 0px 1px rgba(8, 8, 8, 0.12)')};
`;
