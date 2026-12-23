export const compareTokenNames = (first: string, second: string, order: readonly string[] = []): number => {
    const firstIndex = order.indexOf(first);
    const secondIndex = order.indexOf(second);
    const firstOrder = firstIndex === -1 ? order.length : firstIndex;
    const secondOrder = secondIndex === -1 ? order.length : secondIndex;

    return firstOrder - secondOrder || first.localeCompare(second, 'en', { numeric: true });
};
