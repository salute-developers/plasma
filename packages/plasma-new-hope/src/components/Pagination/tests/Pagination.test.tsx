import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { Pagination } from 'src/examples/components/Pagination/Pagination';

describe('Pagination', () => {
    describe('onChangePageValue', () => {
        it('reports a newly selected page only once', async () => {
            const onChangePageValue = vi.fn();
            await render(
                <Pagination
                    count={50}
                    perPage={10}
                    hasPageRange
                    defaultValue={1}
                    onChangePageValue={onChangePageValue}
                />,
            );
            const secondPage = page.getByRole('button', { name: '2', exact: true });

            await secondPage.click();
            await secondPage.click();

            expect(onChangePageValue).toHaveBeenCalledExactlyOnceWith(2);
        });
    });

    describe('quick jump', () => {
        it('reports focus, a committed page and blur from the quick-jump field', async () => {
            const onFocusQuickJump = vi.fn();
            const onBlurQuickJump = vi.fn();
            const onChange = vi.fn();
            const onChangePageValue = vi.fn();
            const onChangePerPageValue = vi.fn();
            await render(
                <>
                    <Pagination
                        count={100}
                        perPage={10}
                        defaultValue={1}
                        hasQuickJump
                        onFocusQuickJump={onFocusQuickJump}
                        onBlurQuickJump={onBlurQuickJump}
                        onChange={onChange}
                        onChangePageValue={onChangePageValue}
                        onChangePerPageValue={onChangePerPageValue}
                    />
                    <button type="button">Done</button>
                </>,
            );
            const field = page.getByRole('textbox');

            await field.fill('4');

            expect(onFocusQuickJump).toHaveBeenCalledExactlyOnceWith(
                expect.objectContaining({ target: field.element() }),
            );
            expect(onChangePageValue).not.toHaveBeenCalled();

            await userEvent.keyboard('{Enter}');

            expect(onChangePageValue).toHaveBeenCalledExactlyOnceWith(4);
            expect(onChange).toHaveBeenCalledExactlyOnceWith(4, 10);

            await page.getByRole('button', { name: 'Done' }).click();

            expect(onBlurQuickJump).toHaveBeenCalledExactlyOnceWith(
                expect.objectContaining({ target: field.element() }),
            );
            expect(onChangePerPageValue).not.toHaveBeenCalled();
        });
    });

    describe('onChangePerPageValue', () => {
        it('reports the new page size and moves the current page inside the new bounds', async () => {
            const onChange = vi.fn();
            const onChangePerPageValue = vi.fn();
            await render(
                <Pagination
                    count={100}
                    defaultPerPage={10}
                    defaultValue={9}
                    hasTotalPages
                    hasPerPage
                    perPageList={[10, 50]}
                    onChange={onChange}
                    onChangePerPageValue={onChangePerPageValue}
                />,
            );

            await page.getByRole('combobox').click();
            await page.getByRole('treeitem', { name: '50', exact: true }).click();

            expect(onChangePerPageValue).toHaveBeenCalledExactlyOnceWith(50);
            expect(onChange).toHaveBeenCalledExactlyOnceWith(2, 50);
        });
    });
});
