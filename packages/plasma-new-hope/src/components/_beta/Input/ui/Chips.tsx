import React, { useState } from 'react';
import type { FocusEventHandler, MutableRefObject, RefObject } from 'react';
import cls from 'classnames';
import { CloseOutline as CloseOutline16 } from '@salutejs/sdds-icons/16/CloseOutline';
import { CloseOutline as CloseOutline24 } from '@salutejs/sdds-icons/24/CloseOutline';

import type { InputProps } from '../Input.types';
import { classes } from '../Input.tokens';
import styles from '../Input.module.css';

type ChipsProps = Pick<InputProps, 'chips' | 'disabled' | 'readOnly' | 'singleLine'> & {
    visibleCount: number;
    chipRefs: MutableRefObject<Array<HTMLButtonElement | null>>;
    measurementRef: RefObject<HTMLDivElement>;
    chipMeasureRefs: MutableRefObject<Array<HTMLSpanElement | null>>;
    counterRef: RefObject<HTMLDivElement>;
    counterMeasureRefs: MutableRefObject<Array<HTMLDivElement | null>>;
    onChipFocus: (index: number, button: HTMLButtonElement) => void;
    onChipBlur: FocusEventHandler<HTMLButtonElement>;
    onRemove: (index: number) => void;
};

const ChipRemoveIcon = () => (
    <>
        <CloseOutline16 className={styles.chipRemoveIcon16} aria-hidden="true" />
        <CloseOutline24 className={styles.chipRemoveIcon24} aria-hidden="true" />
    </>
);

export const Chips = ({
    chips,
    disabled,
    readOnly,
    singleLine,
    visibleCount,
    chipRefs,
    measurementRef,
    chipMeasureRefs,
    counterRef,
    counterMeasureRefs,
    onChipFocus,
    onChipBlur,
    onRemove,
}: ChipsProps) => {
    const [focusVisibleIndex, setFocusVisibleIndex] = useState<number | null>(null);

    if (!chips?.value?.length) {
        return null;
    }

    const occurrences = new Map<string, number>();
    const collapsedCount = chips.value.length - visibleCount;
    const counterValue = Math.max(collapsedCount, 1);
    const chipStyle = { maxWidth: chips.maxWidth };

    return (
        <div
            className={cls(styles.chips, classes.inputChips)}
            style={{ maxWidth: singleLine ? chips.containerMaxWidth : undefined }}
        >
            {chips.value.slice(0, visibleCount).map((chip, index) => {
                const occurrence = occurrences.get(chip.value) ?? 0;
                occurrences.set(chip.value, occurrence + 1);
                const key = `${chip.value}-${occurrence}`;

                if (chips.renderChip) {
                    return chips.onRemove ? (
                        <button
                            className={cls(
                                styles.customChip,
                                styles.customChipRemovable,
                                classes.inputChip,
                                classes.inputChipFull,
                            )}
                            style={chipStyle}
                            key={key}
                            ref={(button) => {
                                chipRefs.current[index] = button;
                            }}
                            type="button"
                            aria-label={`Удалить ${chip.label}`}
                            data-focus-visible={focusVisibleIndex === index || undefined}
                            disabled={disabled || readOnly}
                            onFocus={(event) => {
                                setFocusVisibleIndex(event.currentTarget.matches(':focus-visible') ? index : null);
                                onChipFocus(index, event.currentTarget);
                            }}
                            onBlur={(event) => {
                                setFocusVisibleIndex(null);
                                onChipBlur(event);
                            }}
                            onClick={() => onRemove(index)}
                        >
                            {chips.renderChip(chip, index, { focusVisible: focusVisibleIndex === index })}
                        </button>
                    ) : (
                        <span className={cls(styles.customChip, classes.inputChip)} style={chipStyle} key={key}>
                            {chips.renderChip(chip, index, { focusVisible: false })}
                        </span>
                    );
                }

                return chips.clickArea === 'full' && chips.onRemove ? (
                    <button
                        className={cls(styles.chip, classes.inputChip, styles.chipFull, classes.inputChipFull)}
                        style={chipStyle}
                        key={key}
                        ref={(button) => {
                            chipRefs.current[index] = button;
                        }}
                        type="button"
                        aria-label={`Удалить ${chip.label}`}
                        disabled={disabled || readOnly}
                        onFocus={(event) => onChipFocus(index, event.currentTarget)}
                        onBlur={onChipBlur}
                        onClick={() => onRemove(index)}
                    >
                        <span className={cls(styles.chipText, classes.inputChipText)}>{chip.label}</span>
                        <span className={cls(styles.chipRemove, classes.inputChipRemove)} aria-hidden="true">
                            <ChipRemoveIcon />
                        </span>
                    </button>
                ) : (
                    <span className={cls(styles.chip, classes.inputChip)} style={chipStyle} key={key}>
                        <span className={cls(styles.chipText, classes.inputChipText)}>{chip.label}</span>
                        {chips.onRemove && (
                            <button
                                className={cls(styles.chipRemove, classes.inputChipRemove)}
                                ref={(button) => {
                                    chipRefs.current[index] = button;
                                }}
                                type="button"
                                aria-label={`Удалить ${chip.label}`}
                                disabled={disabled || readOnly}
                                onFocus={(event) => onChipFocus(index, event.currentTarget)}
                                onBlur={onChipBlur}
                                onClick={() => onRemove(index)}
                            >
                                <ChipRemoveIcon />
                            </button>
                        )}
                    </span>
                );
            })}
            {singleLine && (
                <>
                    <div
                        ref={counterRef}
                        className={cls(
                            chips.renderCounter ? styles.customCounter : styles.chip,
                            !chips.renderCounter && styles.collapsedCounter,
                            classes.inputCollapsedChipCounter,
                            collapsedCount === 0 && styles.collapsedCounterHidden,
                        )}
                        data-hidden={collapsedCount === 0 || undefined}
                        aria-hidden={collapsedCount === 0 || undefined}
                        aria-label={collapsedCount > 0 ? `Ещё ${collapsedCount}` : undefined}
                    >
                        {chips.renderCounter ? chips.renderCounter(counterValue) : `+${counterValue}`}
                    </div>
                    <div className={styles.counterMeasurement} aria-hidden="true">
                        {chips.value.map((_, index) => {
                            const count = index + 1;
                            return (
                                <div
                                    className={cls(
                                        chips.renderCounter ? styles.customCounter : styles.chip,
                                        !chips.renderCounter && styles.collapsedCounter,
                                    )}
                                    key={`counter-${count}`}
                                    ref={(element) => {
                                        counterMeasureRefs.current[index] = element;
                                    }}
                                >
                                    {chips.renderCounter ? chips.renderCounter(count) : `+${count}`}
                                </div>
                            );
                        })}
                    </div>
                    <div ref={measurementRef} className={styles.chipsMeasurement} aria-hidden="true">
                        {chips.value.map((chip, index) => (
                            <span
                                className={cls(chips.renderChip ? styles.customChip : styles.chip)}
                                style={chipStyle}
                                key={`${chip.value}-${index}`}
                                ref={(element) => {
                                    chipMeasureRefs.current[index] = element;
                                }}
                            >
                                {chips.renderChip ? (
                                    chips.renderChip(chip, index, { focusVisible: false })
                                ) : (
                                    <>
                                        <span className={styles.chipText}>{chip.label}</span>
                                        {chips.onRemove && (
                                            <span className={styles.chipRemove}>
                                                <ChipRemoveIcon />
                                            </span>
                                        )}
                                    </>
                                )}
                            </span>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
};
