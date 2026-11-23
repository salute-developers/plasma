import styles from './Mask.module.css';

export const privateClasses = {
    active: styles.active,
};

export const classes = {
    root: 'sdds-core-mask-root',
    control: 'sdds-core-mask-control',
    input: 'sdds-core-mask-input',
    presentation: 'sdds-core-mask-presentation',
    value: 'sdds-core-mask-value',
    separator: 'sdds-core-mask-separator',
    placeholder: 'sdds-core-mask-placeholder',
};

export const tokens = {
    /** @styleType color */
    color: '--sdds-core-mask-input-color',
    /** @styleType color */
    caretColor: '--sdds-core-mask-input-caret-color',
    /** @styleType color */
    backgroundColor: '--sdds-core-mask-input-background-color',
    /** @styleType color */
    backgroundColorHover: '--sdds-core-mask-input-background-color-hover',
    /** @styleType color */
    backgroundColorFocus: '--sdds-core-mask-input-background-color-focus',
    /** @styleType color */
    backgroundColorDisabled: '--sdds-core-mask-input-background-color-disabled',
    /** @styleType color */
    backgroundColorReadOnly: '--sdds-core-mask-input-background-color-readonly',
    /** @styleType color */
    borderColor: '--sdds-core-mask-input-border-color',
    /** @styleType color */
    borderColorFocus: '--sdds-core-mask-input-border-color-focus',
    /** @styleType dimension */
    borderWidth: '--sdds-core-mask-input-border-width',
    /** @styleType color */
    focusColor: '--sdds-core-mask-input-focus-color',
    /** @styleType dimension */
    borderRadius: '--sdds-core-mask-input-border-radius',
    /** @styleType dimension */
    height: '--sdds-core-mask-input-height',
    /** @styleType dimension */
    padding: '--sdds-core-mask-input-padding',
    /** @styleType dimension */
    gap: '--sdds-core-mask-input-gap',
    /** @styleType dimension */
    layoutGap: '--sdds-core-mask-input-layout-gap',
    /** @styleType dimension */
    headerGap: '--sdds-core-mask-input-header-gap',
    /** @styleType dimension */
    headerContentGap: '--sdds-core-mask-input-header-content-gap',
    /** @styleType dimension */
    outerLabelGap: '--sdds-core-mask-input-outer-label-gap',
    /** @styleType dimension */
    titleCaptionPaddingTop: '--sdds-core-mask-input-title-caption-padding-top',
    /** @styleType dimension */
    helperGap: '--sdds-core-mask-input-helper-gap',
    /** @styleType dimension */
    helpersGap: '--sdds-core-mask-input-helpers-gap',
    /** @styleType typography @styleProp helperStyle @stylePart letterSpacing */
    helperLetterSpacing: '--sdds-core-mask-input-helper-letter-spacing',
    /** @styleType dimension */
    contentPaddingInline: '--sdds-core-mask-input-content-padding-inline',
    /** @styleType dimension */
    contentSlotPadding: '--sdds-core-mask-input-content-slot-padding',
    /** @styleType dimension */
    contentAfterPadding: '--sdds-core-mask-input-content-right-padding',
    /** @styleType dimension */
    editorGap: '--sdds-core-mask-input-editor-gap',
    /** @styleType dimension */
    affixGap: '--sdds-core-mask-input-affix-gap',
    /** @styleType value */
    dividerDisplay: '--sdds-core-mask-input-divider-display',
    /** @styleType dimension */
    dividerHeight: '--sdds-core-mask-input-divider-height',
    /** @styleType color */
    dividerColor: '--sdds-core-mask-input-divider-color',
    /** @styleType color */
    dividerColorHover: '--sdds-core-mask-input-divider-color-hover',
    /** @styleType color */
    dividerColorFocus: '--sdds-core-mask-input-divider-color-focus',
    /** @styleType dimension */
    minWidth: '--sdds-core-mask-input-min-width',
    /** @styleType typography @styleProp textStyle @stylePart fontFamily */
    fontFamily: '--sdds-core-mask-input-font-family',
    /** @styleType typography @styleProp textStyle @stylePart fontSize */
    fontSize: '--sdds-core-mask-input-font-size',
    /** @styleType typography @styleProp textStyle @stylePart fontStyle */
    fontStyle: '--sdds-core-mask-input-font-style',
    /** @styleType typography @styleProp textStyle @stylePart fontWeight */
    fontWeight: '--sdds-core-mask-input-font-weight',
    /** @styleType typography @styleProp textStyle @stylePart letterSpacing */
    letterSpacing: '--sdds-core-mask-input-letter-spacing',
    /** @styleType typography @styleProp textStyle @stylePart lineHeight */
    lineHeight: '--sdds-core-mask-input-line-height',
    /** @styleType color */
    placeholderColor: '--sdds-core-mask-input-placeholder-color',
    /** @styleType color */
    contentColor: '--sdds-core-mask-input-content-color',
    /** @styleType color */
    contentAfterColor: '--sdds-core-mask-input-content-after-color',
    /** @styleType color */
    affixColor: '--sdds-core-mask-input-affix-color',
    /** @styleType color */
    labelColor: '--sdds-core-mask-input-label-color',
    /** @styleType typography @styleProp labelStyle @stylePart fontFamily */
    labelFontFamily: '--sdds-core-mask-input-label-font-family',
    /** @styleType typography @styleProp labelStyle @stylePart fontStyle */
    labelFontStyle: '--sdds-core-mask-input-label-font-style',
    /** @styleType typography @styleProp labelStyle @stylePart fontWeight */
    labelFontWeight: '--sdds-core-mask-input-label-font-weight',
    /** @styleType typography @styleProp labelStyle @stylePart fontSize */
    labelFontSize: '--sdds-core-mask-input-label-font-size',
    /** @styleType typography @styleProp labelStyle @stylePart letterSpacing */
    labelLetterSpacing: '--sdds-core-mask-input-label-letter-spacing',
    /** @styleType typography @styleProp labelStyle @stylePart lineHeight */
    labelLineHeight: '--sdds-core-mask-input-label-line-height',
    /** @styleType dimension */
    labelSpace: '--sdds-core-mask-input-label-space',
    /** @styleType dimension */
    innerPaddingBlock: '--sdds-core-mask-input-inner-padding-block',
    /** @styleType color */
    titleCaptionColor: '--sdds-core-mask-input-title-caption-color',
    /** @styleType typography @styleProp helperStyle @stylePart fontSize */
    helperFontSize: '--sdds-core-mask-input-helper-font-size',
    /** @styleType typography @styleProp helperStyle @stylePart fontFamily */
    helperFontFamily: '--sdds-core-mask-input-helper-font-family',
    /** @styleType typography @styleProp helperStyle @stylePart fontStyle */
    helperFontStyle: '--sdds-core-mask-input-helper-font-style',
    /** @styleType typography @styleProp helperStyle @stylePart fontWeight */
    helperFontWeight: '--sdds-core-mask-input-helper-font-weight',
    /** @styleType typography @styleProp helperStyle @stylePart lineHeight */
    helperLineHeight: '--sdds-core-mask-input-helper-line-height',
    /** @styleType color */
    captionColor: '--sdds-core-mask-input-caption-color',
    /** @styleType color */
    counterColor: '--sdds-core-mask-input-counter-color',
    /** @styleType color */
    indicatorColor: '--sdds-core-mask-input-indicator-color',
    /** @styleType dimension */
    indicatorGap: '--sdds-core-mask-input-indicator-gap',
    /** @styleType color */
    requiredColor: '--sdds-core-mask-input-required-color',
    /** @styleType dimension */
    requiredSize: '--sdds-core-mask-input-required-size',
    /** @styleType dimension */
    requiredTop: '--sdds-core-mask-input-required-top',
    /** @styleType dimension */
    requiredLeftInset: '--sdds-core-mask-input-required-left-inset',
    /** @styleType dimension */
    requiredLeftTop: '--sdds-core-mask-input-required-left-top',
    /** @styleType dimension */
    fieldRequiredSize: '--sdds-core-mask-input-field-required-size',
    /** @styleType dimension */
    fieldRequiredTop: '--sdds-core-mask-input-field-required-top',
    /** @styleType dimension */
    fieldRequiredInset: '--sdds-core-mask-input-field-required-inset',
    /** @styleType value */
    fieldRequiredTransform: '--sdds-core-mask-input-field-required-transform',
    /** @styleType dimension */
    fieldRequiredHintOffset: '--sdds-core-mask-input-field-required-hint-offset',
    /** @styleType dimension */
    hintSize: '--sdds-core-mask-input-hint-size',
    /** @styleType dimension */
    outerHintGap: '--sdds-core-mask-input-outer-hint-gap',
    /** @styleType color */
    hintColor: '--sdds-core-mask-input-hint-color',
    /** @styleType float */
    contentAfterOpacityReadOnly: '--sdds-core-mask-input-content-after-opacity-readonly',
    /** @styleType float */
    disabledOpacity: '--sdds-core-mask-input-disabled-opacity',
    /** @styleType value */
    maskFontFamily: '--sdds-core-mask-font-family',
    /** @styleType color */
    maskPlaceholderColor: '--sdds-core-mask-placeholder-color',
    /** @styleType color */
    selectionColor: '--sdds-core-mask-selection-color',
    /** @styleType color */
    selectionBackgroundColor: '--sdds-core-mask-selection-background-color',
};

/**
 * Рантайм-пропсы: поведение структуры поля, которое передаётся через `_runtimeProps`, а не CSS-переменной.
 * Значение — имя пропа ядра.
 */
export const runtimeProps = {
    /** @styleType enum @styleValues outer inner none @styleDefault outer */
    labelPlacement: 'labelPlacement',
};
