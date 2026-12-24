import React, { forwardRef, useState, useRef } from 'react';
import cls from 'classnames';
import {
    useFloating,
    useInteractions,
    useClick,
    useFocus,
    useDismiss,
    useRole,
    arrow,
    offset,
    shift,
    flip,
    useHover,
    safePolygon,
    FloatingPortal,
    autoUpdate,
    limitShift,
    useMergeRefs,
} from '@floating-ui/react';

import { useCloseOnScroll } from '../../../hooks/useCloseOnScroll';
import { OverlayLayerProvider, OverlayOwnerGuard, useOverlayLayer } from '../Overlay/useOverlayLayer';
import { ARROW_PADDING, getFloatingPortalProps, useTailStyle } from '../Popover/utils';
import { Slot } from '../utils/Slot';

import { classes } from './Tooltip.tokens';
import type { TooltipProps } from './Tooltip.types';
import styles from './Tooltip.module.css';

const TooltipContent = forwardRef<HTMLDivElement, TooltipProps>((props, ref) => {
    const {
        children,
        target,
        iconSlot,
        trigger = 'click',
        placement = 'bottom',
        hasTail = true,
        flip: outsideFlip = false,
        shift: outsideShift = false,
        offset: outerOffset = 0,
        delayOpen = 0,
        delayClose = 0,
        zIndex = 1000,
        portal,
        closeOnScroll = false,
        closeOnScrollThreshold,
        // @ts-ignore
        _configClassName,
        ...rest
    } = props;

    const [opened, setOpened] = useState(false);

    const arrowRef = useRef<HTMLDivElement | null>(null);

    const handleToggle = (nextOpened: boolean) => {
        setOpened(nextOpened);
    };

    const { refs, floatingStyles, context, middlewareData, placement: calculatedPlacement, isPositioned } = useFloating(
        {
            whileElementsMounted: autoUpdate,
            placement,
            open: opened,
            onOpenChange: handleToggle,
            middleware: [
                offset(
                    ({ placement: currentPlacement }) => {
                        const [crossAxis, mainAxis] = Array.isArray(outerOffset) ? outerOffset : [0, outerOffset];
                        if (!hasTail) {
                            return { crossAxis, mainAxis };
                        }

                        const side = currentPlacement.split('-')[0];
                        const { width = 0, height = 0 } = arrowRef.current?.getBoundingClientRect() ?? {};
                        const tailOffset = side === 'top' || side === 'bottom' ? height : width;

                        return { crossAxis, mainAxis: tailOffset + mainAxis };
                    },
                    [outerOffset, hasTail],
                ),
                outsideFlip && flip(),
                outsideShift &&
                    shift({
                        limiter: limitShift(),
                    }),
                hasTail && arrow({ element: arrowRef, padding: ARROW_PADDING }),
            ],
        },
    );

    const overlay = useOverlayLayer({
        type: 'tooltip',
        group: 'tooltip',
        opened,
        closeOnOutside: trigger === 'click',
        onCloseRequest: () => handleToggle(false),
    });

    const referenceRef = useMergeRefs([refs.setReference, overlay.setReference]);
    const floatingRef = useMergeRefs([refs.setFloating, overlay.setRoot]);
    const isManaged = overlay.mode === 'managed';

    const getPortalProps = () => {
        // Владелец-диалог принимает портал внутрь своего дерева
        if (overlay.ownerPortalRoot !== undefined) {
            return { root: overlay.ownerPortalRoot };
        }

        // В Standalone явный portal важнее наследования от владельца
        if (!isManaged && portal) {
            return getFloatingPortalProps(portal);
        }

        // Вложенный слой без своего portal рендерится в портал владельца
        if (overlay.ownerId) {
            return {};
        }

        // В Managed проп portal игнорируется: окно всегда идёт в хост OverlayProvider
        if (isManaged) {
            return { root: overlay.host };
        }

        return getFloatingPortalProps(portal);
    };

    const click = useClick(context, {
        enabled: trigger === 'click' || trigger === 'hover',
        ignoreMouse: trigger === 'hover',
    });
    const focus = useFocus(context, { enabled: trigger === 'focus' });
    // В Managed Escape и клик снаружи маршрутизирует менеджер
    const dismiss = useDismiss(context, {
        enabled: true,
        escapeKey: !isManaged,
        outsidePress: !isManaged,
    });
    const role = useRole(context, { role: 'tooltip' });
    const hover = useHover(context, {
        mouseOnly: true,
        enabled: trigger === 'hover',
        move: !closeOnScroll,
        handleClose: safePolygon({
            requireIntent: false,
        }),
        delay: {
            open: delayOpen,
            close: delayClose,
        },
    });

    const { getReferenceProps, getFloatingProps } = useInteractions([dismiss, role, click, hover, focus]);

    useCloseOnScroll({
        enabled: closeOnScroll,
        opened,
        targetRef: refs.domReference,
        threshold: closeOnScrollThreshold,
        onClose: () => context.onOpenChange(false),
    });

    const referenceProps = getReferenceProps();
    // Сохраняем описания цели и добавляем к ним ID открытой подсказки.
    const describedBy = cls(target.props['aria-describedby'], referenceProps['aria-describedby']) || undefined;

    const { side, tailStyle } = useTailStyle(calculatedPlacement, middlewareData, ARROW_PADDING);

    return (
        <>
            <Slot ref={referenceRef} {...referenceProps} aria-describedby={describedBy}>
                {target}
            </Slot>

            {opened && (
                <FloatingPortal {...getPortalProps()}>
                    <OverlayLayerProvider id={overlay.layerId}>
                        <div
                            ref={floatingRef}
                            className={styles.root}
                            style={{
                                ...floatingStyles,
                                zIndex: isManaged ? undefined : zIndex,
                                visibility: isPositioned ? 'visible' : 'hidden',
                            }}
                            {...getFloatingProps()}
                            data-overlay-mode={overlay.mode}
                        >
                            <div
                                ref={ref}
                                {...rest}
                                className={cls(styles.wrapper, _configClassName, rest.className, classes.tooltipRoot)}
                                data-tooltip-open={opened}
                            >
                                {iconSlot && <div className={styles.iconWrapper}>{iconSlot}</div>}

                                {children}

                                {hasTail && (
                                    <div
                                        ref={arrowRef}
                                        className={styles.tail}
                                        data-side={side}
                                        style={tailStyle}
                                        aria-hidden="true"
                                    />
                                )}
                            </div>
                        </div>
                    </OverlayLayerProvider>
                </FloatingPortal>
            )}
        </>
    );
});

export const Tooltip = forwardRef<HTMLDivElement, TooltipProps>((props, ref) => (
    <OverlayOwnerGuard>
        <TooltipContent {...props} ref={ref} />
    </OverlayOwnerGuard>
));
