import React, { forwardRef, useState, useRef } from 'react';
import cls from 'classnames';
import {
    useFloating,
    useInteractions,
    useClick,
    useFocus,
    useDismiss,
    useRole,
    FloatingFocusManager,
    arrow,
    offset,
    useHover,
    safePolygon,
    shift,
    flip,
    size,
    FloatingPortal,
    autoUpdate,
    limitShift,
    useMergeRefs,
} from '@floating-ui/react';

import addFocusMixin from '../mixins/addFocus.module.css';
import { Slot } from '../utils/Slot';
import { OverlayLayerProvider, OverlayOwnerGuard, useOverlayLayer } from '../Overlay/useOverlayLayer';

import { Resizable } from './Resizable';
import { ARROW_PADDING, matchPlacements, getFloatingPortalProps, useTailStyle } from './utils';
import { classes, tokens } from './Popover.tokens';
import type { PopoverProps } from './Popover.types';
import styles from './Popover.module.css';

const CloseIcon = () => (
    <svg className={cls(styles.closeIcon, classes.popoverCloseIcon)} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M5 19L19 5M5 5l14 14" stroke="currentColor" strokeWidth={2} strokeLinecap="round" />
    </svg>
);

const PopoverContent = forwardRef<HTMLDivElement, PopoverProps>((props, ref) => {
    const {
        appearance = 'default',
        children,
        target,
        opened: outerOpened,
        defaultOpened = false,
        trigger = 'click',
        placement = 'bottom',
        hasTail = true,
        flip: outsideFlip = false,
        shift: outsideShift = false,
        offset: outerOffset = 0,
        outsideClick = true,
        resizable = false,
        onResizeStart,
        onResizeEnd,
        onToggle,
        onCloseRequest,
        delayOpen = 0,
        delayClose = 0,
        zIndex = 1000,
        portal,
        // @ts-ignore
        _configClassName,
        ...rest
    } = props;

    const [innerOpened, setInnerOpened] = useState(defaultOpened);

    const opened = outerOpened ?? innerOpened;

    const arrowRef = useRef<HTMLDivElement | null>(null);
    const [availableWidth, setAvailableWidth] = useState<number>();

    const handleToggle = (nextOpened: boolean) => {
        setInnerOpened(nextOpened);

        if (onToggle) {
            onToggle(nextOpened);
        }
    };

    const { refs, floatingStyles, context, middlewareData, placement: calculatedPlacement, isPositioned } = useFloating(
        {
            whileElementsMounted: autoUpdate,
            placement,
            open: opened,
            onOpenChange: handleToggle,
            middleware: [
                outsideShift &&
                    shift({
                        limiter: limitShift(),
                    }),
                outsideFlip && flip(),
                hasTail && arrow({ element: arrowRef, padding: ARROW_PADDING }),
                offset(
                    ({ placement: currentPlacement }) => {
                        if (!hasTail) {
                            return outerOffset;
                        }

                        const side = currentPlacement.split('-')[0];
                        const { width = 0, height = 0 } = arrowRef.current?.getBoundingClientRect() ?? {};
                        const tailOffset = side === 'top' || side === 'bottom' ? height : width;

                        return tailOffset + outerOffset;
                    },
                    [outerOffset, hasTail],
                ),
                size({
                    apply({ rects, elements, availableWidth }) {
                        const width = Math.max(0, availableWidth);

                        elements.floating.style.setProperty(tokens.targetWidth, `${rects.reference.width}px`);
                        elements.floating.style.setProperty(tokens.availableWidth, `${width}px`);
                        setAvailableWidth(width);
                    },
                }),
            ],
        },
    );

    const overlay = useOverlayLayer({
        type: 'popover',
        group: 'popover',
        opened,
        closeOnOutside: outsideClick,
        onCloseRequest: (reason) => {
            const rejected = onCloseRequest?.(reason) === false;

            if ((reason === 'escape' || reason === 'outside' || reason === 'action') && rejected) {
                return;
            }

            handleToggle(false);
        },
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
        enabled: trigger === 'click' || matchMedia('(hover: none)').matches,
    });
    const focus = useFocus(context, { enabled: trigger === 'focus' });
    // В Managed Escape и клик снаружи маршрутизирует менеджер
    const dismiss = useDismiss(context, {
        enabled: true,
        escapeKey: !isManaged,
        outsidePress: !isManaged && outsideClick,
    });
    const role = useRole(context);
    const hover = useHover(context, {
        mouseOnly: true,
        enabled: trigger === 'hover',
        handleClose: safePolygon({
            requireIntent: false,
        }),
        delay: {
            open: delayOpen,
            close: delayClose,
        },
    });

    const { getReferenceProps, getFloatingProps } = useInteractions([dismiss, role, click, hover, focus]);

    const { side, tailStyle } = useTailStyle(calculatedPlacement, middlewareData, ARROW_PADDING);

    return (
        <>
            <Slot ref={referenceRef} {...getReferenceProps({ className: classes.popoverTarget })}>
                {target}
            </Slot>

            {opened && (
                <FloatingPortal {...getPortalProps()}>
                    <OverlayLayerProvider id={overlay.layerId}>
                        <FloatingFocusManager context={context} modal={false}>
                            <div
                                ref={floatingRef}
                                className={cls(styles.root, _configClassName, classes.popoverPositioner)}
                                style={{
                                    ...floatingStyles,
                                    zIndex: isManaged ? undefined : zIndex,
                                    visibility: isPositioned ? 'visible' : 'hidden',
                                }}
                                {...getFloatingProps()}
                                data-overlay-mode={overlay.mode}
                            >
                                <Resizable
                                    placement={matchPlacements(placement)}
                                    resizable={resizable}
                                    availableWidth={availableWidth}
                                    onResizeStart={onResizeStart}
                                    onResizeEnd={onResizeEnd}
                                >
                                    <div
                                        ref={ref}
                                        {...rest}
                                        className={cls(styles.wrapper, rest.className, classes.popoverRoot)}
                                        data-popover-open={opened}
                                    >
                                        {hasTail && (
                                            <div
                                                ref={arrowRef}
                                                className={cls(styles.tail, classes.popoverTail)}
                                                data-side={side}
                                                style={tailStyle}
                                                aria-hidden="true"
                                            />
                                        )}

                                        <div className={cls(styles.content, classes.popoverContent)}>{children}</div>

                                        {appearance === 'closeInner' && (
                                            <button
                                                type="button"
                                                aria-label="Закрыть"
                                                className={cls(
                                                    styles.closeButton,
                                                    classes.popoverCloseIconButton,
                                                    addFocusMixin.focus,
                                                )}
                                                onClick={() => handleToggle(false)}
                                            >
                                                <CloseIcon />
                                            </button>
                                        )}
                                    </div>
                                </Resizable>
                            </div>
                        </FloatingFocusManager>
                    </OverlayLayerProvider>
                </FloatingPortal>
            )}
        </>
    );
});

export const Popover = forwardRef<HTMLDivElement, PopoverProps>((props, ref) => (
    <OverlayOwnerGuard>
        <PopoverContent {...props} ref={ref} />
    </OverlayOwnerGuard>
));
