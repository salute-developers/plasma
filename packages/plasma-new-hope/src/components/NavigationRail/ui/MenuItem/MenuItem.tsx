import React from 'react';
import cls from 'classnames';

import { classes } from '../../NavigationRail.tokens';

import { MenuItemProps } from './MenuItem.types';
import {
    ExtraCounter,
    IconWrapper,
    Icon,
    StyledIndicator,
    RightContentWrapper,
    ContentLeftWrapper,
    Label,
    Link,
} from './MenuItem.styles';

export const MenuItem: React.FC<MenuItemProps> = (props) => {
    const {
        onClick,
        href,
        target,
        disabled,
        selected,
        icon,
        contentLeft,
        label,
        isOpen,
        hasIndicator,
        counter,
        extraPlacement = 'absolute',
    } = props;

    const onMenuClick = typeof onClick === 'function' && !disabled ? onClick : undefined;

    const hasCustomContentLeft = Boolean(contentLeft);
    const showExtra = extraPlacement !== 'none' && (hasIndicator || counter !== undefined);
    const hasAbsoluteAnchor = Boolean(contentLeft || icon);
    const isExtraAbsolute = showExtra && hasAbsoluteAnchor && (extraPlacement === 'absolute' || !isOpen);
    const isExtraEnd = showExtra && !isExtraAbsolute;

    const menuClasses = cls(
        classes.navigationRailMenuItem,
        selected && classes.navigationRailMenuItemSelected,
        disabled && classes.navigationRailMenuItemDisabled,
        hasCustomContentLeft && classes.navigationRailMenuItemContentLeft,
        isExtraEnd && classes.navigationRailMenuItemExtraEnd,
    );

    const indicators = showExtra ? (
        <>
            {hasIndicator && (
                <StyledIndicator className={cls(isExtraAbsolute && classes.navigationRailMenuIndicator)} />
            )}
            {counter !== undefined && (
                <ExtraCounter className={cls(isExtraAbsolute && classes.navigationRailMenuCounter)} count={counter} />
            )}
        </>
    ) : null;

    const contentLeftItem = contentLeft ? (
        <ContentLeftWrapper>
            {contentLeft}
            {isExtraAbsolute && indicators}
        </ContentLeftWrapper>
    ) : null;

    const iconItem = icon ? (
        <IconWrapper>
            <Icon>{icon}</Icon>
            {isExtraAbsolute && !contentLeft && indicators}
        </IconWrapper>
    ) : null;

    return typeof onClick === 'function' ? (
        <div className={menuClasses} onClick={onMenuClick}>
            {contentLeft && contentLeftItem}
            {icon && iconItem}
            {isOpen && <Label className={classes.navigationRailMenuItemLabel}>{label}</Label>}
            {isExtraEnd && <RightContentWrapper>{indicators}</RightContentWrapper>}
        </div>
    ) : (
        <Link
            className={cls(classes.navigationRailMenuLink, menuClasses)}
            href={href}
            disabled={disabled}
            rel="noopener noreferrer"
            target={target}
        >
            {contentLeft && contentLeftItem}
            {icon && iconItem}
            {isOpen && <Label className={classes.navigationRailMenuItemLabel}>{label}</Label>}
            {isExtraEnd && <RightContentWrapper>{indicators}</RightContentWrapper>}
        </Link>
    );
};
