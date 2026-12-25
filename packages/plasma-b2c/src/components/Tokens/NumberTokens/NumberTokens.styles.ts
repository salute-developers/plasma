import styled from 'styled-components';
import { bodyM, h2, textParagraph, textParagraphActive, textParagraphHover, textSecondary } from '@sddsjs/plasma_b2c';

export const TokensWrapper = styled.div`
    margin-top: 1.5rem;
    margin-left: 3rem;

    display: flex;
    flex-direction: column;
    gap: 2rem;
`;

export const TokensTitle = styled.h2`
    margin: 0;
    font-family: ${h2.fontFamily};
    font-size: ${h2.fontSize};
    font-style: ${h2.fontStyle};
    font-weight: ${h2.fontWeight};
    letter-spacing: ${h2.letterSpacing};
    line-height: ${h2.lineHeight};
`;

export const TokensDataWrapper = styled.div`
    display: flex;
    flex-direction: column;
    gap: 1rem;
`;

export const TokenInfo = styled.p`
    margin: 0;
    font-family: ${bodyM.fontFamily};
    font-size: ${bodyM.fontSize};
    font-style: ${bodyM.fontStyle};
    font-weight: ${bodyM.fontWeight};
    letter-spacing: ${bodyM.letterSpacing};
    line-height: ${bodyM.lineHeight};
    cursor: copy;

    color: ${textParagraph};

    &.value {
        text-align: end;
    }

    &:hover {
        color: ${textParagraphHover};
    }

    &:active {
        color: ${textParagraphActive};
    }
`;

export const TokenData = styled.div`
    display: grid;
    grid-template-columns: 16.75rem 3.813rem;
    column-gap: 1.5rem;
    row-gap: 0.75rem;
`;

export const TokenDataHeader = styled(TokenData)`
    ${TokenInfo} {
        color: ${textSecondary};
        cursor: default;
        pointer-events: none;

        &:hover {
            color: ${textSecondary};
        }

        &:active {
            color: ${textSecondary};
        }
    }
`;
