import React, { forwardRef, useMemo, useEffect } from 'react';
import { safeUseId, cx } from 'src/utils';
import type { RootProps } from 'src/engines/types';

import {
    IconDisclosureLeftWithOffset,
    IconDisclosureRightWithOffset,
    IconDisclosureDownWithOffset,
    IconDisclosureUpWithOffset,
} from '../../../_Icon';
import { classes, tokens } from '../../tokens';
import { useSegmentInner } from '../../SegmentProvider/SegmentProvider';
import { useSegmentLayout } from '../../hooks/useSegmentLayout';

import { base as sizeCSS } from './variations/_size/base';
import { base as viewCSS } from './variations/_view/base';
import { base as disabledCSS } from './variations/_disabled/base';
import { base as pilledCSS } from './variations/_pilled/base';
import { base as filledBackgroundCSS } from './variations/_filledBackgound/base';
import { base as stretchCSS } from './variations/_stretch/base';
import { base as orientationCSS } from './variations/_orientation/base';
import type { SegmentGroupProps } from './SegmentGroup.types';
import {
    StyledContent,
    StyledContentWrapper,
    StyledThumb,
    StyledThumbWrapper,
    base,
    StyledLeftArrow,
    StyledRightArrow,
    StyledTopArrow,
    StyledBottomArrow,
} from './SegmentGroup.styles';

export { getChildNodes } from '../../hooks/useSegmentLayout';

export const segmentGroupRoot = (Root: RootProps<HTMLDivElement, SegmentGroupProps>) =>
    forwardRef<HTMLDivElement, SegmentGroupProps>((props, outerRef) => {
        const {
            id,
            selectionMode,
            pilled,
            stretch,
            clip = true,
            orientation = 'horizontal',
            filledBackground = false,
            hasBackground = false,
            hasDivider = false,
            disabled = false,
            size,
            view,
            children,
            ...rest
        } = props;

        const {
            setSelectionMode,
            setDisabledGroup,
            setHasDivider,
            setOrientation,
            selectedSegmentItems,
            getItemRef,
        } = useSegmentInner();

        const {
            scrollRef,
            trackRef,
            thumbRef,
            canClip,
            isVertical,
            isMultipleSelection,
            firstItemVisible,
            lastItemVisible,
            handleScroll,
            onKeyDown,
            scrollToItem,
        } = useSegmentLayout({ props, selectedSegmentItems, getItemRef });

        const uniqId = safeUseId();
        const segmentGroupId = id || uniqId;

        const stretchClass =
            (clip ? firstItemVisible && lastItemVisible : true) && stretch ? classes.segmentStretch : undefined;

        const orientationClass = isVertical ? classes.segmentVertical : undefined;
        const clipScrollClass = canClip ? classes.segmentGroupClipScroll : undefined;

        const pilledAttr = (view !== 'clear' || hasBackground) && pilled;
        const filledBackgroundAttr = (view !== 'clear' && filledBackground) || hasBackground;

        const pilledClass = pilledAttr ? classes.segmentPilled : undefined;
        const filledClass = filledBackgroundAttr ? classes.segmentGroupFilledBackground : undefined;

        const PreviousButton = useMemo(() => {
            const ArrowNode = isVertical ? StyledTopArrow : StyledLeftArrow;
            return (
                <ArrowNode
                    type="button"
                    aria-label="Предыдущий сегмент"
                    onClick={() => scrollToItem('prev')}
                    tabIndex={disabled ? -1 : 0}
                    disabled={disabled}
                >
                    {isVertical ? (
                        <IconDisclosureUpWithOffset color={`var(${tokens.arrowColor})`} size="s" />
                    ) : (
                        <IconDisclosureLeftWithOffset color={`var(${tokens.arrowColor})`} />
                    )}
                </ArrowNode>
            );
        }, [scrollToItem, disabled, isVertical]);

        const NextButton = useMemo(() => {
            const ArrowNode = isVertical ? StyledBottomArrow : StyledRightArrow;
            return (
                <ArrowNode
                    type="button"
                    aria-label="Следующий сегмент"
                    onClick={() => scrollToItem('next')}
                    tabIndex={disabled ? -1 : 0}
                    disabled={disabled}
                >
                    {isVertical ? (
                        <IconDisclosureDownWithOffset color={`var(${tokens.arrowColor})`} size="s" />
                    ) : (
                        <IconDisclosureRightWithOffset color={`var(${tokens.arrowColor})`} />
                    )}
                </ArrowNode>
            );
        }, [scrollToItem, disabled, isVertical]);

        useEffect(() => {
            selectionMode && setSelectionMode(selectionMode);
            setDisabledGroup(disabled);
            setHasDivider(hasDivider);
            setOrientation(orientation);
        }, [selectionMode, disabled, hasDivider, orientation]);

        return (
            <Root
                view={view}
                size={size}
                orientation={orientation}
                id={segmentGroupId}
                ref={outerRef}
                filledBackground={filledBackgroundAttr}
                disabled={disabled}
                pilled={pilledAttr}
                className={cx(pilledClass, filledClass, stretchClass, orientationClass)}
                onKeyDown={onKeyDown}
                {...rest}
            >
                {!firstItemVisible && PreviousButton}
                <StyledContentWrapper className={cx(clipScrollClass)} ref={scrollRef} onScroll={handleScroll}>
                    <StyledContent ref={trackRef}>
                        {children}
                        {!isMultipleSelection && (
                            <StyledThumbWrapper aria-hidden data-segment-thumb>
                                <StyledThumb ref={thumbRef} />
                            </StyledThumbWrapper>
                        )}
                    </StyledContent>
                </StyledContentWrapper>
                {!lastItemVisible && NextButton}
            </Root>
        );
    });

export const segmentGroupConfig = {
    name: 'SegmentGroup',
    tag: 'div',
    layout: segmentGroupRoot,
    // INFO: Вариация, которую раскладка не передаёт корню: пересечения сопоставляют её по пропу компонента.
    options: { intersectionsByComponentProps: ['stretch'] },
    base,
    variations: {
        size: {
            css: sizeCSS,
        },
        view: {
            css: viewCSS,
        },
        disabled: {
            css: disabledCSS,
            attrs: true,
        },
        pilled: {
            css: pilledCSS,
        },
        stretch: {
            css: stretchCSS,
        },
        orientation: {
            css: orientationCSS,
        },
        filledBackground: {
            css: filledBackgroundCSS,
        },
    },
    defaults: {
        view: 'clear',
        size: 'xs',
    },
};
