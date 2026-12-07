import React from 'react';
import type { CSSProperties } from 'react';
import styled from 'styled-components';

export const sizeMap = {
    xs: 1, // 16px
    s: 1.5, // 24px
    m: 2.25, // 36px
};

export type IconSize = keyof typeof sizeMap;

export interface IconProps {
    size?: IconSize;
    color?: string;
    className?: string;
    style?: CSSProperties;
}

interface IconRootProps extends IconProps {
    size: IconSize;
    icon: React.FC<IconProps>;
}

const IconsRoot = styled.div`
    width: var(--icon-size);
    height: var(--icon-size);
    flex: none;

    /* Нужно чтобы svg была блочным элементов для отключения baseline */
    svg {
        display: block;
    }
`;

export const IconRoot: React.FC<IconRootProps> = ({ icon: Icon, size, color, className, style, ...rest }) => (
    <IconsRoot
        aria-hidden
        style={{ '--icon-size': `${sizeMap[size]}rem`, ...style } as CSSProperties}
        className={`icon-root-container ${className || ''}`}
        {...rest}
    >
        <Icon color={color || 'var(--plasma-colors-primary, var(--text-primary))'} size={size} />
    </IconsRoot>
);
