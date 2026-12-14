import { describe, expect, it } from 'vitest';

import { flattenVisibleTree, getTreePathKey } from '../utils/flattenVisibleTree';

const items = [
    {
        value: 'a',
        label: 'A',
        items: [
            { value: 'a1', label: 'A1' },
            { value: 'a2', label: 'A2', items: [{ value: 'a21', label: 'A21' }] },
        ],
    },
    { value: 'b', label: 'B', items: [{ value: 'b1', label: 'B1' }] },
    { value: 'c', label: 'C' },
];

const values = (treePath = {}) => flattenVisibleTree(items, treePath).rows.map(({ item }) => item.value);

describe('flattenVisibleTree', () => {
    it('returns only the top level when nothing is expanded', () => {
        expect(values()).toEqual(['a', 'b', 'c']);
    });

    it('adds descendants of expanded nodes in render order', () => {
        expect(values({ a: {} })).toEqual(['a', 'a1', 'a2', 'b', 'c']);
        expect(values({ a: { a2: {} }, b: {} })).toEqual(['a', 'a1', 'a2', 'a21', 'b', 'b1', 'c']);
    });

    it('describes position and state of each row', () => {
        const { rows } = flattenVisibleTree(items, { a: { a2: {} } });
        const row = (value: string) => rows.find(({ item }) => item.value === value);

        expect(row('a')).toMatchObject({ key: 'a', depth: 0, isOpened: true, setSize: 3, posInSet: 1 });
        expect(row('a2')).toMatchObject({ key: 'a/a2', depth: 1, isOpened: true, setSize: 2, posInSet: 2 });
        expect(row('a21')).toMatchObject({ key: 'a/a2/a21', depth: 2, isOpened: false, setSize: 1, posInSet: 1 });
        expect(row('b')).toMatchObject({ key: 'b', depth: 0, isOpened: false, setSize: 3, posInSet: 2 });
    });

    it('finds a row index by focused path without scanning rows', () => {
        const { rows, indexByPath } = flattenVisibleTree(items, { a: { a2: {} } });

        expect(rows[indexByPath.get(getTreePathKey([0, 1, 0])) as number].item.value).toBe('a21');
        expect(rows[indexByPath.get(getTreePathKey([2])) as number].item.value).toBe('c');
        // Потомки свёрнутого узла в список не попадают.
        expect(indexByPath.get(getTreePathKey([1, 0]))).toBeUndefined();
        expect(indexByPath.get(getTreePathKey([]))).toBeUndefined();
    });

    it('keeps row keys when filtering shifts item indexes', () => {
        const keyOf = (tree: typeof items, value: string) =>
            flattenVisibleTree(tree, { b: {} }).rows.find(({ item }) => item.value === value)?.key;
        const filtered = items.slice(1);

        expect(keyOf(filtered, 'b')).toBe(keyOf(items, 'b'));
        expect(keyOf(filtered, 'b1')).toBe(keyOf(items, 'b1'));
        expect(keyOf(filtered, 'c')).toBe(keyOf(items, 'c'));
    });

    it('keeps keys unique when branches contain equal values', () => {
        const withDuplicates = [
            { value: 'a', label: 'A', items: [{ value: 'same', label: 'A-child' }] },
            { value: 'b', label: 'B', items: [{ value: 'same', label: 'B-child' }] },
        ];
        const { rows } = flattenVisibleTree(withDuplicates, { a: {}, b: {} });

        expect(rows.map(({ key }) => key)).toEqual(['a', 'a/same', 'b', 'b/same']);
    });

    it('handles empty input', () => {
        expect(flattenVisibleTree(undefined, {})).toEqual({ rows: [], indexByPath: new Map() });
    });
});
