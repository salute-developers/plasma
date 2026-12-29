import React, { forwardRef } from 'react';
import cls from 'classnames';
import styled from 'styled-components';

import { RootProps } from '../../engines';
import { useEscKeyDown } from '../../hooks';
import { useOverlayContentLock } from '../../hooks/useOverlayContentLock';

import { NavigationRailProps } from './NavigationRail.types';
import { base as viewCSS } from './variations/_view/base';
import { base as sizeCSS } from './variations/_size/base';
import { base, Content, Footer, Overlay } from './NavigationRail.styles';
import { Section } from './ui/Section';
import { classes } from './NavigationRail.tokens';

const Wrapper = styled.div``;

export const navigationRailRoot = (
    Root: RootProps<
        HTMLDivElement,
        Omit<
            NavigationRailProps,
            'opened' | 'header' | 'sections' | 'footer' | 'mode' | 'onHide' | 'expandOnClick' | 'onOpen'
        >
    >,
) => {
    return forwardRef<HTMLDivElement, NavigationRailProps>((props, ref) => {
        const {
            opened = true,
            header,
            sections,
            footer,
            mode = 'static',
            onHide,
            expandOnClick = false,
            onOpen,
            children,
            ...rest
        } = props;

        const isOverlay = mode === 'overlay' || mode === 'drawer';
        const isOverlayContentBlocked = mode === 'overlay' && opened;
        const canExpandOnClick = expandOnClick && !opened;
        const { sidebarRef, contentRef } = useOverlayContentLock(isOverlayContentBlocked);

        useEscKeyDown({
            opened: isOverlayContentBlocked,
            onClose: () => onHide?.(),
        });

        const handleSidebarClick = () => {
            if (!canExpandOnClick) {
                return;
            }

            onOpen?.();
        };

        return (
            <Root ref={ref} {...rest}>
                <Wrapper
                    ref={sidebarRef}
                    tabIndex={isOverlayContentBlocked ? -1 : undefined}
                    className={cls(
                        classes.navigationRailSidebar,
                        isOverlay && classes.navigationRailSidebarOverlay,
                        !opened && classes.navigationRailSidebarClosed,
                        canExpandOnClick && classes.navigationRailSidebarExpandable,
                    )}
                    onClick={handleSidebarClick}
                >
                    {header}

                    {sections.map(({ items, label, hasDivider }, index) => (
                        <Section key={index} items={items} label={label} isOpen={opened} hasDivider={hasDivider} />
                    ))}

                    {footer && <Footer>{footer}</Footer>}
                </Wrapper>
                {mode === 'overlay' && opened && <Overlay onClick={onHide} />}
                <Content ref={contentRef} className={cls(isOverlay && classes.navigationRailContentOverlay)}>
                    {children}
                </Content>
            </Root>
        );
    });
};

export const navigationRailConfig = {
    name: 'NavigationRail',
    tag: 'div',
    layout: navigationRailRoot,
    base,
    variations: {
        size: {
            css: sizeCSS,
        },
        view: {
            css: viewCSS,
        },
    },
    defaults: {
        view: 'default',
        size: 's',
    },
};
