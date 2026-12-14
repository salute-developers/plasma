import type { ItemOption } from '../Combobox.types';
import type { TreePathState } from '../reducers/treePathReducer';

export type FlatTreeRow = {
    item: ItemOption;
    // Путь из значений до элемента, например «fruits/apple».
    // Уникален в пределах дерева, если значения соседних элементов различаются.
    key: string;
    depth: number;
    isOpened: boolean;
    // Количество элементов на уровне и номер элемента среди них (для aria-setsize и aria-posinset).
    setSize: number;
    posInSet: number;
};

export type FlatTree = {
    rows: FlatTreeRow[];
    // Индекс строки по пути из индексов: позволяет найти строку без перебора списка.
    indexByPath: Map<string, number>;
};

// Ключ для indexByPath по пути из индексов, в формате focusedPath: [0, 12, 3] => «0/12/3».
export const getTreePathKey = (path: number[]) => path.join('/');

/**
 * Превращает дерево в плоский список видимых строк:
 * в результат попадают элементы верхнего уровня и потомки только раскрытых узлов.
 * Порядок совпадает с порядком отрисовки дерева сверху вниз.
 */
export const flattenVisibleTree = (items: ItemOption[] = [], treePath: TreePathState = {}): FlatTree => {
    const rows: FlatTreeRow[] = [];
    const indexByPath = new Map<string, number>();

    const traverse = (
        levelItems: ItemOption[],
        openedLevels: TreePathState | undefined,
        keyPrefix: string,
        pathPrefix: string,
        depth: number,
    ) => {
        const setSize = levelItems.length;

        for (let index = 0; index < setSize; index++) {
            const item = levelItems[index];
            const value = item.value.toString();
            const key = `${keyPrefix}${value}`;
            const path = `${pathPrefix}${index}`;
            const openedLevel = openedLevels?.[value] as TreePathState | undefined;
            const isOpened = Boolean(item.items) && openedLevel !== undefined;

            indexByPath.set(path, rows.length);
            rows.push({ item, key, depth, isOpened, setSize, posInSet: index + 1 });

            if (item.items && isOpened) {
                traverse(item.items, openedLevel, `${key}/`, `${path}/`, depth + 1);
            }
        }
    };

    traverse(items, treePath, '', '', 0);

    return { rows, indexByPath };
};
