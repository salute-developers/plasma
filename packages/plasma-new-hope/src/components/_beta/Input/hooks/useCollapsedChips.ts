import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';

import { useIsomorphicLayoutEffect } from '../../../../hooks/useIsomorphicLayoutEffect';
import { classes } from '../Input.tokens';
import type { InputChip, InputProps } from '../Input.types';

const EMPTY_CHIPS: InputChip[] = [];

type CollapsedChipsOptions = Pick<InputProps, 'chips' | 'singleLine' | 'textBefore' | 'textAfter'> & {
    viewportRef: RefObject<HTMLDivElement>;
};

const getAffixWidth = (element: HTMLElement | null, side: 'left' | 'right') => {
    if (!element) {
        return 0;
    }

    const style = getComputedStyle(element);
    const margin = side === 'left' ? style.marginLeft : style.marginRight;

    return element.offsetWidth + (parseFloat(margin) || 0);
};

export const useCollapsedChips = ({ chips, singleLine, textBefore, textAfter, viewportRef }: CollapsedChipsOptions) => {
    const values = chips?.value ?? EMPTY_CHIPS;
    const hasChips = values.length > 0;
    const [visibleCount, setVisibleCount] = useState(values.length);
    const measurementRef = useRef<HTMLDivElement>(null);
    const chipMeasureRefs = useRef<Array<HTMLSpanElement | null>>([]);
    const counterRef = useRef<HTMLDivElement>(null);
    const counterMeasureRefs = useRef<Array<HTMLDivElement | null>>([]);
    const containerWidthRef = useRef<HTMLDivElement>(null);
    const inputMinWidthMeasurementRef = useRef<HTMLDivElement>(null);

    const measure = () => {
        if (!singleLine || !hasChips) {
            setVisibleCount(values.length);
            return;
        }

        const viewport = viewportRef.current;
        const measurement = measurementRef.current;
        if (!viewport || !measurement) {
            return;
        }

        chipMeasureRefs.current.length = values.length;
        const widths = chipMeasureRefs.current.map((chip) => chip?.offsetWidth ?? 0);
        const viewportGap = parseFloat(getComputedStyle(viewport).columnGap) || 0;
        const chipGap = parseFloat(getComputedStyle(measurement).columnGap) || 0;
        const inputMinWidth = inputMinWidthMeasurementRef.current?.offsetWidth ?? 0;
        const beforeWidth = getAffixWidth(viewport.querySelector<HTMLElement>(`.${classes.inputTextBefore}`), 'right');
        const afterWidth = getAffixWidth(viewport.querySelector<HTMLElement>(`.${classes.inputTextAfter}`), 'left');
        const autoAvailableWidth = Math.max(
            0,
            viewport.clientWidth - inputMinWidth - beforeWidth - afterWidth - viewportGap,
        );
        const containerMaxWidth = containerWidthRef.current?.offsetWidth ?? Number.POSITIVE_INFINITY;
        const availableWidth = Math.min(autoAvailableWidth, containerMaxWidth);
        const chipsWidth = widths.reduce((total, width) => total + width, 0) + chipGap * (values.length - 1);

        if (chipsWidth <= availableWidth) {
            setVisibleCount(values.length);
            return;
        }

        const counterWidth = counterMeasureRefs.current.reduce(
            (maxWidth, counter) => Math.max(maxWidth, counter?.offsetWidth ?? 0),
            counterRef.current?.offsetWidth ?? 0,
        );
        let nextVisibleCount = 0;
        let nextWidth = counterWidth;

        for (let index = 0; index < values.length; index += 1) {
            nextWidth += widths[index] + chipGap;
            if (nextWidth > availableWidth) {
                break;
            }
            nextVisibleCount = index + 1;
        }

        setVisibleCount(nextVisibleCount);
    };

    const measureRef = useRef(measure);
    measureRef.current = measure;
    const hasRemove = Boolean(chips?.onRemove);

    useIsomorphicLayoutEffect(() => {
        measureRef.current();
    }, [
        singleLine,
        values,
        textBefore,
        textAfter,
        chips?.maxWidth,
        chips?.containerMaxWidth,
        chips?.clickArea,
        chips?.renderChip,
        chips?.renderCounter,
        hasRemove,
    ]);

    useEffect(() => {
        if (!singleLine || !hasChips || typeof window.ResizeObserver === 'undefined') {
            return;
        }

        let frame: number | undefined;
        const observer = new window.ResizeObserver(() => {
            if (frame !== undefined) {
                window.cancelAnimationFrame(frame);
            }
            frame = window.requestAnimationFrame(() => measureRef.current());
        });
        const viewport = viewportRef.current;
        const elements = new Set([
            viewport,
            measurementRef.current,
            counterRef.current,
            containerWidthRef.current,
            inputMinWidthMeasurementRef.current,
            viewport?.querySelector(`.${classes.inputTextBefore}`),
            viewport?.querySelector(`.${classes.inputTextAfter}`),
        ]);

        elements.forEach((element) => {
            if (element) {
                observer.observe(element);
            }
        });

        return () => {
            observer.disconnect();
            if (frame !== undefined) {
                window.cancelAnimationFrame(frame);
            }
        };
    }, [hasChips, singleLine, textBefore, textAfter, viewportRef]);

    return {
        visibleCount: singleLine ? Math.min(visibleCount, values.length) : values.length,
        measurementRef,
        chipMeasureRefs,
        counterRef,
        counterMeasureRefs,
        containerWidthRef,
        inputMinWidthMeasurementRef,
    };
};
