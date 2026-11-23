import React from 'react';
import cls from 'classnames';

import type { InputRenderProps } from '../../Input';
import type { MaskSelection } from '../Mask.types';
import type { MaskSegment } from '../utils/mask';
import { classes } from '../Mask.tokens';
import styles from '../Mask.module.css';

type MaskControlProps = {
    active: boolean;
    composing: boolean;
    contentSized: boolean;
    inputProps: InputRenderProps;
    segments: MaskSegment[];
    selection: MaskSelection;
    scrollLeft: number;
};

export const MaskControl = ({
    active,
    composing,
    contentSized,
    inputProps,
    segments,
    selection,
    scrollLeft,
}: MaskControlProps) => (
    <div
        className={cls(
            styles.control,
            contentSized && styles.controlContentSized,
            classes.control,
            active && styles.masked,
        )}
    >
        <input
            {...inputProps}
            size={1}
            className={cls(
                inputProps.className,
                styles.input,
                active && !composing && styles.maskedInput,
                classes.input,
            )}
        />
        {active && !composing && (
            <span
                className={cls(styles.presentation, classes.presentation)}
                aria-hidden="true"
                style={{ transform: `translate(${-scrollLeft}px, -50%)` }}
            >
                {segments.map((segment, index) => (
                    <span
                        key={index}
                        className={cls(styles[segment.kind], classes[segment.kind])}
                        data-selected={
                            (segment.kind === 'value' &&
                                segment.start < selection.end &&
                                segment.end > selection.start) ||
                            undefined
                        }
                    >
                        {segment.text}
                    </span>
                ))}
            </span>
        )}
    </div>
);
