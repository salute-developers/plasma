import { convertTheme } from './convertTheme';
import { compareTokenNames } from './tokenOrder';

export type GroupedNumberTokens = Record<string, string>;

const radiusOrder = ['null', 'cRxxs', 'cRxs', 'cRs', 'cRm', 'cRl', 'cRxl', 'cRxxl', 'cRcircle', 'rounded'];

const sortByValue = (tokens: GroupedNumberTokens, order: readonly string[] = []): GroupedNumberTokens =>
    Object.fromEntries(
        Object.entries(tokens).sort(
            ([firstName, firstValue], [secondName, secondValue]) =>
                Number(firstValue) - Number(secondValue) || compareTokenNames(firstName, secondName, order),
        ),
    );

export const getGroupedCornerRadiusTokens = (themes: string): GroupedNumberTokens => {
    const cornerRadiusToken = 'border-radius';
    const result: GroupedNumberTokens = {
        null: '0',
    };

    const parsedTokens = convertTheme(themes);
    const actualTokens = Object.entries(parsedTokens).filter(([name]) => name.includes(cornerRadiusToken));

    const processedTokens = actualTokens.reduce((acc, [name, value]) => {
        const actualName = name.replace(/border-radius-/g, 'cR');
        const actualValue = `${value.match(/px/gim)?.[0] ? value.replace('px', '') : parseFloat(value) * 16}`;

        acc[actualName] = actualValue;

        return acc;
    }, result);

    return sortByValue({ ...processedTokens, rounded: '1000' }, radiusOrder);
};

export const getGroupedSpacingTokens = (themes: string): GroupedNumberTokens => {
    const cornerRadiusToken = 'spacing';
    const excludeTypoToken = 'plasma-typo';

    const parsedTokens = convertTheme(themes);
    const actualTokens = Object.entries(parsedTokens).filter(
        ([name]) => name.includes(cornerRadiusToken) && !name.includes(excludeTypoToken),
    );

    const groupedTokens = actualTokens.reduce((acc, [name, value]) => {
        const actualName = name.replace(/-/g, '');
        const actualValue = `${value.match(/px/gim)?.[0] ? value.replace('px', '') : parseFloat(value) * 16}`;

        acc[actualName] = actualValue;

        return acc;
    }, {} as GroupedNumberTokens);

    return sortByValue(groupedTokens);
};
