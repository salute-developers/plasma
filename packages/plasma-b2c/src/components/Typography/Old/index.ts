import {
    bodyConfig,
    buttonTypographyConfig,
    captionConfig as captionDefaultConfig,
    displayConfig,
    footnoteConfig,
    headlineConfig,
    paragraphConfig,
    paragraphTextConfig,
    underlineConfig as underlineDefaultConfig,
    subtitleConfig as subtitleDefaultConfig,
    component,
    mergeConfig,
} from '@salutejs/plasma-new-hope/styled-components';

import { configBody1, configBody2, configBody3 } from './Body.config';
import { configButton1, configButton2 } from './Button.config';
import { config as captionConfigCustom } from './Caption.config';
import { configDisplay1, configDisplay2, configDisplay3 } from './Display.config';
import { configFootnote1, configFootnote2 } from './Footnote.config';
import { configHeadline1, configHeadline2, configHeadline3, configHeadline4, configHeadline5 } from './Headline.config';
import { configParagraph1, configParagraph2 } from './Paragraph.config';
import { configParagraphText1, configParagraphText2 } from './ParagraphText.config';
import { config as underlineConfigCustom } from './Underline.config';
import { config as subtitleConfigCustom } from './Subtitle.config';

const body1Config = mergeConfig(bodyConfig, configBody1);
const Body1Component = component(body1Config);

const body2Config = mergeConfig(bodyConfig, configBody2);
const Body2Component = component(body2Config);

const body3Config = mergeConfig(bodyConfig, configBody3);
const Body3Component = component(body3Config);

const button1Config = mergeConfig(buttonTypographyConfig, configButton1);
const Button1Component = component(button1Config);

const button2Config = mergeConfig(buttonTypographyConfig, configButton2);
const Button2Component = component(button2Config);

const captionConfig = mergeConfig(captionDefaultConfig, captionConfigCustom);
const CaptionComponent = component(captionConfig);

const display1Config = mergeConfig(displayConfig, configDisplay1);
const Display1Component = component(display1Config);

const display2Config = mergeConfig(displayConfig, configDisplay2);
const Display2Component = component(display2Config);

const display3Config = mergeConfig(displayConfig, configDisplay3);
const Display3Component = component(display3Config);

const footnote1Config = mergeConfig(footnoteConfig, configFootnote1);
const Footnote1Component = component(footnote1Config);

const footnote2Config = mergeConfig(footnoteConfig, configFootnote2);
const Footnote2Component = component(footnote2Config);

const headline1Config = mergeConfig(headlineConfig, configHeadline1);
const Headline1Component = component(headline1Config);

const headline2Config = mergeConfig(headlineConfig, configHeadline2);
const Headline2Component = component(headline2Config);

const headline3Config = mergeConfig(headlineConfig, configHeadline3);
const Headline3Component = component(headline3Config);

const headline4Config = mergeConfig(headlineConfig, configHeadline4);
const Headline4Component = component(headline4Config);

const headline5Config = mergeConfig(headlineConfig, configHeadline5);
const Headline5Component = component(headline5Config);

const underlineConfig = mergeConfig(underlineDefaultConfig, underlineConfigCustom);
const UnderlineComponent = component(underlineConfig);

const subtitleConfig = mergeConfig(subtitleDefaultConfig, subtitleConfigCustom);
const SubtitleComponent = component(subtitleConfig);

const paragraph1Config = mergeConfig(paragraphConfig, configParagraph1);
const Paragraph1Component = component(paragraph1Config);

const paragraph2Config = mergeConfig(paragraphConfig, configParagraph2);
const Paragraph2Component = component(paragraph2Config);

const paragraphText1Config = mergeConfig(paragraphTextConfig, configParagraphText1);
const ParagraphText1Component = component(paragraphText1Config);

const paragraphText2Config = mergeConfig(paragraphTextConfig, configParagraphText2);
const ParagraphText2Component = component(paragraphText2Config);

/**
 * @deprecated Используйте `<BodyM>`.
 * @see BodyM
 */
export const Body1 = Body1Component;

/**
 * @deprecated Используйте `<BodyM bold>`.
 * @see BodyM
 */
export const Body2 = Body2Component;
export const Body3 = Body3Component;

/**
 * @deprecated Используйте `<BodyM bold>`.
 * @see BodyM
 */
export const Button1 = Button1Component;

/**
 * @deprecated Используйте `<BodyS bold>`.
 * @see BodyS
 */
export const Button2 = Button2Component;

/**
 * @deprecated Используйте `<BodyXS>`.
 * @see BodyXS
 */
export const Caption = CaptionComponent;

export const Display1 = Display1Component;
export const Display2 = Display2Component;
export const Display3 = Display3Component;

/**
 * @deprecated Используйте `<BodyS>`.
 * @see BodyS
 */
export const Footnote1 = Footnote1Component;

/**
 * @deprecated Используйте `<BodyS bold>`.
 * @see BodyS
 */
export const Footnote2 = Footnote2Component;

/**
 * @deprecated Используйте `<H1>`.
 * @see H1
 */
export const Headline1 = Headline1Component;

/**
 * @deprecated Используйте `<H2>`.
 * @see H2
 */
export const Headline2 = Headline2Component;

/**
 * @deprecated Используйте `<H3>`.
 * @see H3
 */
export const Headline3 = Headline3Component;

/**
 * @deprecated Используйте `<H4>`.
 * @see H4
 */
export const Headline4 = Headline4Component;

/**
 * @deprecated Используйте `<H5>`.
 * @see H5
 */
export const Headline5 = Headline5Component;

/**
 * @deprecated Используйте `<TextM>`.
 * @see TextM
 */
export const P1 = Paragraph1Component;

/**
 * @deprecated Используйте `<TextM bold>`.
 * @see TextM
 */
export const P2 = Paragraph2Component;

/**
 * @deprecated Используйте `<TextM>`.
 * @see TextM
 */
export const ParagraphText1 = ParagraphText1Component;

/**
 * @deprecated Используйте `<TextM bold>`.
 * @see TextM
 */
export const ParagraphText2 = ParagraphText2Component;

/**
 * @deprecated Прямой замены нет: подберите актуальный компонент типографики по макету.
 */
export const Underline = UnderlineComponent;

/**
 * @deprecated Прямой замены нет: подберите актуальный компонент типографики по макету.
 */
export const Subtitle = SubtitleComponent;
