import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { Tree } from 'src/examples/components/Tree/Tree';

describe('Tree', () => {
    describe('onTreeSelect', () => {
        it('reports selection of a leaf by its key', async () => {
            const onSelect = vi.fn();
            await render(
                <Tree
                    items={[{ key: 'root', title: 'Folder', children: [{ key: 'readme', title: 'Readme' }] }]}
                    defaultExpandAll
                    onTreeSelect={onSelect}
                />,
            );

            await page.getByText('Readme').click();

            expect(onSelect).toHaveBeenCalledExactlyOnceWith(
                ['readme'],
                expect.objectContaining({ selected: true, node: expect.objectContaining({ key: 'readme' }) }),
            );
        });
    });

    describe('onTreeExpand', () => {
        it('reports expansion and collapse without selecting the folder', async () => {
            const onTreeSelect = vi.fn();
            const onTreeExpand = vi.fn();
            await render(
                <Tree
                    items={[{ key: 'root', title: 'Folder', children: [{ key: 'readme', title: 'Readme' }] }]}
                    onTreeExpand={onTreeExpand}
                    onTreeSelect={onTreeSelect}
                />,
            );
            const toggle = document.querySelector<HTMLElement>('.rc-tree-switcher_close')!;

            await userEvent.click(toggle);

            await expect.element(page.getByText('Readme')).toBeVisible();
            expect(onTreeExpand).toHaveBeenLastCalledWith(
                ['root'],
                expect.objectContaining({ expanded: true, node: expect.objectContaining({ key: 'root' }) }),
            );

            await userEvent.click(toggle);

            expect(onTreeExpand).toHaveBeenLastCalledWith(
                [],
                expect.objectContaining({ expanded: false, node: expect.objectContaining({ key: 'root' }) }),
            );
            expect(onTreeExpand).toHaveBeenCalledTimes(2);
            expect(onTreeSelect).not.toHaveBeenCalled();
        });
    });

    describe('onTreeCheck', () => {
        it('reports checked keys separately from selected keys', async () => {
            const onTreeCheck = vi.fn();
            const onTreeSelect = vi.fn();
            await render(
                <Tree
                    items={[{ key: 'readme', title: 'Readme' }]}
                    checkable
                    onTreeCheck={onTreeCheck}
                    onTreeSelect={onTreeSelect}
                />,
            );
            const checkbox = document.querySelector<HTMLElement>('.rc-tree-checkbox')!;

            await userEvent.click(checkbox);

            expect(onTreeCheck).toHaveBeenCalledExactlyOnceWith(
                ['readme'],
                expect.objectContaining({ checked: true, node: expect.objectContaining({ key: 'readme' }) }),
            );

            await userEvent.click(checkbox);

            expect(onTreeCheck).toHaveBeenLastCalledWith(
                [],
                expect.objectContaining({ checked: false, node: expect.objectContaining({ key: 'readme' }) }),
            );
            expect(onTreeSelect).not.toHaveBeenCalled();
        });
    });
});
