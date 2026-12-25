import styled, { css } from 'styled-components';

import { classes, tokens } from './NavigationRail.tokens';

export const base = css`
    display: flex;
    box-sizing: border-box;
    height: 100%;
    width: 100%;
    position: relative;

    .${classes.navigationRailMenuItemSelected} {
        background: var(${tokens.menuItemSelectedColor});
    }

    .${classes.navigationRailMenuLink} {
        text-decoration: none;
        color: var(${tokens.color});

        &:visited,
        &:hover,
        &:visited:hover {
            color: var(${tokens.color});
        }
    }

    .${classes.navigationRailMenuItem} {
        position: relative;
        padding: var(${tokens.menuItemPadding});
        display: flex;
        gap: var(${tokens.menuItemGap});
        align-items: center;
        cursor: pointer;
        border-radius: var(${tokens.menuItemBorderRadius});
        box-sizing: border-box;
        height: var(${tokens.sidebarWidthClosed});
        min-width: var(${tokens.sidebarWidthClosed});
        overflow: visible;

        font-family: var(${tokens.menuItemFontFamily});
        font-size: var(${tokens.menuItemFontSize});
        font-style: var(${tokens.menuItemFontStyle});
        font-weight: var(${tokens.menuItemFontWeight});
        letter-spacing: var(${tokens.menuItemFontLetterSpacing});
        line-height: var(${tokens.menuItemFontLineHeight});

        &:hover {
            background: var(${tokens.menuItemHoverColor});
        }
    }

    .${classes.navigationRailMenuItemDisabled} {
        cursor: not-allowed;
        opacity: var(${tokens.menuItemDisabledOpacity});
    }

    .${classes.navigationRailMenuItemExtraEnd} {
        width: 100%;

        .${classes.navigationRailMenuItemLabel} {
            flex: 1;
            min-width: 0;
        }
    }

    .${classes.navigationRailMenuItemContentLeft} {
        gap: var(${tokens.menuItemContentLeftMargin});

        .${classes.navigationRailMenuIndicator} {
            position: absolute;
            top: 0;
            right: 0;
            margin: 0;
        }

        .${classes.navigationRailMenuCounter} {
            position: absolute;
            top: -0.25rem;
            right: -0.25rem;
            margin: 0;
        }
    }

    .${classes.navigationRailMenuIndicator} {
        position: absolute;
        top: -0.375rem;
        right: -0.375rem;
        margin: 0;
    }

    .${classes.navigationRailMenuCounter} {
        position: absolute;
        top: -0.625rem;
        right: -0.625rem;
        margin: 0;
    }

    .${classes.navigationRailSidebar} {
        width: 100%;
        display: flex;
        flex-direction: column;
        overflow-y: auto;
        box-sizing: content-box;
        color: var(${tokens.color});

        height: calc(100% - 2rem);
        padding: var(${tokens.sidebarPadding});
        min-width: var(${tokens.sidebarWidth});
        max-width: var(${tokens.sidebarWidth});
        box-shadow: var(${tokens.sidebarBoxShadow});
        background: var(${tokens.sidebarBackground});

        &::-webkit-scrollbar {
            width: 0.188rem;
        }

        &::-webkit-scrollbar-thumb,
        &::-webkit-scrollbar-track {
            background-color: var(${tokens.scrollbarColor});
            background-clip: content-box;
            border: 0.063rem solid transparent;
            border-radius: 1rem;
        }
    }

    .${classes.navigationRailSidebarExpandable} {
        cursor: pointer;
    }

    .${classes.navigationRailSidebarClosed} {
        min-width: var(${tokens.sidebarWidthClosed});
        max-width: var(${tokens.sidebarWidthClosed});

        .${classes.navigationRailMenuItem} {
            justify-content: center;
            padding: calc((var(${tokens.sidebarWidthClosed}) - var(${tokens.iconContainerSize})) / 2);
        }

        .${classes.navigationRailSectionHeader} {
            justify-content: center;
            padding: calc((var(${tokens.sidebarWidthClosed}) - var(${tokens.sectionIconSize})) / 2);
        }
    }

    .${classes.navigationRailSidebarOverlay} {
        position: absolute;
        top: 0;
        left: 0;
        z-index: 1;
    }

    .${classes.navigationRailContentOverlay} {
        margin-left: calc(var(${tokens.sidebarWidthClosed}) + 1.5rem);
    }

    .${classes.navigationRailArrowInverse} {
        transform: rotate(-180deg);
    }
`;

export const Content = styled.div`
    width: 100%;
    height: 100%;
`;

export const Overlay = styled.div`
    position: absolute;
    top: 0;
    right: 0;
    left: calc(var(${tokens.sidebarWidth}) + 1.5rem);
    bottom: 0;
    z-index: 1;
    background-color: var(${tokens.overlayBackground});
    cursor: pointer;
`;

export const Footer = styled.div`
    margin-top: auto;
`;
