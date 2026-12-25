import { privateTokens } from '../Select.tokens';

export const getListMaxHeight = (maxHeight = '100vh'): string =>
    `min(${maxHeight}, var(${privateTokens.availableHeight}, 100vh))`;
