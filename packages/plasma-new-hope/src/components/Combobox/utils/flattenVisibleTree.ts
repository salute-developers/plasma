import type { ItemOption } from '../Combobox.types';
import type { TreePathState } from '../reducers/treePathReducer';

export type FlatTreeRow = {
    item: ItemOption;
    // Путь из индексов до элемента в виде строки, например «0/12/3». Уникален в пределах дерева.
    key: string;
    depth: number;
    isOpened: boolean;
    // Количество элементов на уровне и номер элемента среди них (для aria-setsize и aria-posinset).
    setSize: number;
    posInSet: number;
};

export type FlatTree = {
    rows: FlatTreeRow[];
    // Индекс строки по её ключу: позволяет найти строку без перебора списка.
    indexByKey: Map<string, number>;
};

// Ключ строки по пути из индексов, в формате focusedPath: [0, 12, 3] => «0/12/3».
export const getTreeRowKey = (path: number[]) => path.join('/');

/**
 * Превращает дерево в плоский список видимых строк:
 * в результат попадают элементы верхнего уровня и потомки только раскрытых узлов.
 * Порядок совпадает с порядком отрисовки дерева сверху вниз.
 */
export const flattenVisibleTree = (items: ItemOption[] = [], treePath: TreePathState = {}): FlatTree => {
    const rows: FlatTreeRow[] = [];
    const indexByKey = new Map<string, number>();

    const traverse = (
        levelItems: ItemOption[],
        openedLevels: TreePathState | undefined,
        keyPrefix: string,
        depth: number,
    ) => {
        const setSize = levelItems.length;

        for (let index = 0; index < setSize; index++) {
            const item = levelItems[index];
            const key = `${keyPrefix}${index}`;
            const openedLevel = openedLevels?.[item.value.toString()] as TreePathState | undefined;
            const isOpened = Boolean(item.items) && openedLevel !== undefined;

            indexByKey.set(key, rows.length);
            rows.push({ item, key, depth, isOpened, setSize, posInSet: index + 1 });

            if (item.items && isOpened) {
                traverse(item.items, openedLevel, `${key}/`, depth + 1);
            }
        }
    };

    traverse(items, treePath, '', 0);

    return { rows, indexByKey };
};
