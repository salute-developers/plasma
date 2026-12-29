import { css, keyframes, InterpolationFunction } from 'styled-components';

import { skeletonGradient, skeletonGradientLighter } from '../tokens';

const loading = keyframes`
    from {
        background-position: -100vw 0;
    }

    to {
        background-position: 0 0;
    }
`;

export interface SkeletonGradientProps {
    lighter?: boolean;
}

export const applySkeletonGradient: InterpolationFunction<SkeletonGradientProps> = ({ lighter }) =>
    css`
        position: relative;
        overflow: hidden;
        z-index: 1; /* for safari */

        &::before {
            content: '';
            position: absolute;
            inset: 0;
            animation: ${loading} 4s linear infinite;
            background-image: ${lighter ? skeletonGradientLighter : skeletonGradient};
            background-repeat: repeat-x;
            background-size: 200vw 100%;
            background-position: -100vw 0;
        }
    `;
