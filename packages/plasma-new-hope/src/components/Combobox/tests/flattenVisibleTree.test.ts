import { describe, expect, it } from 'vitest';

import { flattenVisibleTree, getTreeRowKey } from '../utils/flattenVisibleTree';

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

        expect(row('a')).toMatchObject({ key: '0', depth: 0, isOpened: true, setSize: 3, posInSet: 1 });
        expect(row('a2')).toMatchObject({ key: '0/1', depth: 1, isOpened: true, setSize: 2, posInSet: 2 });
        expect(row('a21')).toMatchObject({ key: '0/1/0', depth: 2, isOpened: false, setSize: 1, posInSet: 1 });
        expect(row('b')).toMatchObject({ key: '1', depth: 0, isOpened: false, setSize: 3, posInSet: 2 });
    });

    it('finds a row index by focused path without scanning rows', () => {
        const { rows, indexByKey } = flattenVisibleTree(items, { a: { a2: {} } });

        expect(rows[indexByKey.get(getTreeRowKey([0, 1, 0])) as number].item.value).toBe('a21');
        expect(rows[indexByKey.get(getTreeRowKey([2])) as number].item.value).toBe('c');
        // Потомки свёрнутого узла в список не попадают.
        expect(indexByKey.get(getTreeRowKey([1, 0]))).toBeUndefined();
        expect(indexByKey.get(getTreeRowKey([]))).toBeUndefined();
    });

    it('keeps keys unique when branches contain equal values', () => {
        const withDuplicates = [
            { value: 'a', label: 'A', items: [{ value: 'same', label: 'A-child' }] },
            { value: 'b', label: 'B', items: [{ value: 'same', label: 'B-child' }] },
        ];
        const { rows } = flattenVisibleTree(withDuplicates, { a: {}, b: {} });

        expect(rows.map(({ key }) => key)).toEqual(['0', '0/0', '1', '1/0']);
    });

    it('handles empty input', () => {
        expect(flattenVisibleTree(undefined, {})).toEqual({ rows: [], indexByKey: new Map() });
    });
});
