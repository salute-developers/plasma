import React, { useState } from 'react';
import cls from 'classnames';

import { MenuItem } from '../MenuItem/MenuItem';
import { classes } from '../../NavigationDrawer.tokens';

import { SectionProps } from './Section.types';
import { StyledSection, SectionHeader, SectionDivider, SectionIcon, ArrowIcon, Label } from './Section.styles';

export const Section = <T extends boolean = false>({
    items,
    label,
    withContentLeft,
    isOpen,
    className,
    hasDivider = false,
    sectionIconPlacement,
    ...rest
}: SectionProps<T>) => {
    const [isCollapsed, setIsCollapsed] = useState(false);

    const icon = (
        <SectionIcon className={classes.navigationDrawerSectionIcon}>
            <ArrowIcon className={cls(isCollapsed && classes.navigationDrawerArrowInverse)} color="inherit" />
        </SectionIcon>
    );

    const sectionHeaderClassName = cls(
        classes.navigationDrawerSectionHeader,
        sectionIconPlacement === 'end' && classes.navigationDrawerSectionIconPlacementEnd,
    );

    const headerContent =
        sectionIconPlacement == null ? (
            <>
                {withContentLeft && label && icon}
                {isOpen && <Label className={classes.navigationDrawerSectionLabel}>{label}</Label>}
                {!withContentLeft && icon}
            </>
        ) : (
            <>
                {icon}
                {isOpen && <Label className={classes.navigationDrawerSectionLabel}>{label}</Label>}
            </>
        );

    return (
        <StyledSection className={className} {...rest}>
            {label ? (
                <SectionHeader className={sectionHeaderClassName} onClick={() => setIsCollapsed(!isCollapsed)}>
                    {headerContent}
                </SectionHeader>
            ) : (
                hasDivider && <SectionDivider />
            )}

            {!isCollapsed &&
                items.map((item, index) => (
                    <MenuItem {...item} key={index} withContentLeft={withContentLeft} isOpen={isOpen} />
                ))}
        </StyledSection>
    );
};
