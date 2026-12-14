import { css } from 'styled-components';

import { classes, tokens } from '../../TextField.tokens';
import {
    Input,
    InputPlaceholder,
    InputWrapper,
    Label,
    StyledLeftHelper,
    StyledRightHelper,
    StyledContentLeft,
    StyledContentRight,
    TitleCaption,
} from '../../TextField.styles';

export const base = css`
    /* Изоляция держит внутренние слои поля. Пока hint открыт, её нужно снять:
       иначе подсказка остаётся под выпадающим списком, у которого z-index снаружи поля. */
    &:not(.${classes.hintOpened}) {
        isolation: isolate;
    }

    &[readonly] {
        ${InputWrapper} {
            position: relative;
            z-index: 0;
            color: var(${tokens.colorReadOnly});
            background: transparent;
            box-shadow: none;

            &::before {
                position: absolute;
                content: '';
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                border-radius: var(${tokens.borderRadius});
                background-color: var(${tokens.backgroundColorReadOnly});
                box-shadow: inset 0 0 0 var(${tokens.borderWidth}) var(${tokens.borderColorReadOnly}),
                    var(${tokens.boxShadow}, inset 0 0 0 0 transparent);
                opacity: var(${tokens.readOnlyOpacity});
                z-index: -1;
            }

            &:hover {
                background-color: transparent;
                box-shadow: none;
            }

            &:focus-within {
                background-color: transparent;
                box-shadow: none;
            }
        }

        &.${classes.hasDivider} ${InputWrapper} {
            background-color: var(${tokens.backgroundColorReadOnly});

            &::before {
                top: unset;
                background-color: var(${tokens.dividerColorReadOnly}, var(${tokens.dividerColor}));
                opacity: 1;
            }
        }

        ${InputWrapper}:focus-within ${InputPlaceholder}, ${InputPlaceholder} {
            color: var(${tokens.placeholderColorReadOnly});
        }

        ${Input} {
            color: var(${tokens.colorReadOnly});
            cursor: default;
            min-width: unset;
        }

        ${TitleCaption} {
            color: var(${tokens.titleCaptionColorReadOnly}, var(${tokens.titleCaptionColor}));
        }

        ${StyledLeftHelper} {
            color: var(${tokens.leftHelperColorReadOnly});
        }

        ${StyledRightHelper} {
            color: var(${tokens.rightHelperColorReadOnly});
        }

        ${StyledContentLeft}:hover {
            color: var(${tokens.contentSlotColor});
        }

        ${StyledContentRight} {
            opacity: var(${tokens.contentSlotRightOpacityReadOnly});
        }

        ${StyledContentRight}:hover, ${StyledContentRight}:active {
            cursor: default;
            color: var(${tokens.contentSlotRightColor}, var(${tokens.contentSlotColor}));
        }

        &.${classes.outerLabelPlacement} ${Label} {
            color: var(${tokens.labelColorReadOnly});
        }
    }
`;
