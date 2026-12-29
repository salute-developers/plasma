import React, { useState } from 'react';
import cls from 'classnames';

import { MenuItem } from '../MenuItem/MenuItem';
import { classes } from '../../NavigationRail.tokens';

import { SectionProps } from './Section.types';
import { StyledSection, SectionHeader, SectionDivider, ArrowIcon, Label } from './Section.styles';

export const Section = ({ items, label, isOpen, className, hasDivider = false, ...rest }: SectionProps) => {
    const [isCollapsed, setIsCollapsed] = useState(false);

    const icon = <ArrowIcon className={cls(isCollapsed && classes.navigationRailArrowInverse)} color="inherit" />;

    return (
        <StyledSection className={className} {...rest}>
            {label ? (
                <SectionHeader
                    className={classes.navigationRailSectionHeader}
                    onClick={() => setIsCollapsed(!isCollapsed)}
                >
                    {icon}
                    {isOpen && <Label>{label}</Label>}
                </SectionHeader>
            ) : (
                hasDivider && <SectionDivider />
            )}

            {!isCollapsed && items.map((item, index) => <MenuItem {...item} key={index} isOpen={isOpen} />)}
        </StyledSection>
    );
};
