import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { SegmentGroup, SegmentItem } from 'src/examples/components/Segment/Segment';

import { classes } from '../tokens';
import { SegmentProvider } from '../SegmentProvider/SegmentProvider';

describe('Segment', () => {
    it('reports the value of the segment activated by its label', async () => {
        const onChangeSelected = vi.fn();
        await render(
            <SegmentProvider defaultSelected={['first']} onChangeSelected={onChangeSelected}>
                <SegmentGroup>
                    <SegmentItem value="first" label="First" />
                    <SegmentItem value="second" label="Second" />
                </SegmentGroup>
            </SegmentProvider>,
        );

        await page.getByText('Second').click();

        expect(onChangeSelected).toHaveBeenCalledExactlyOnceWith('second');
    });

    it('keeps the only selection when singleSelectedRequired is set', async () => {
        const onChangeSelected = vi.fn();
        await render(
            <SegmentProvider defaultSelected={['first']} singleSelectedRequired onChangeSelected={onChangeSelected}>
                <SegmentGroup>
                    <SegmentItem value="first" label="First" />
                    <SegmentItem value="second" label="Second" />
                </SegmentGroup>
            </SegmentProvider>,
        );
        const first = page.getByRole('button', { name: 'First' });

        await first.click();

        await expect.element(first).toHaveClass(classes.selectedSegmentItem);
        expect(onChangeSelected).toHaveBeenCalledExactlyOnceWith('first');
    });

    it('adds and removes a selection without clearing other items in multiple mode', async () => {
        const onChangeSelected = vi.fn();
        await render(
            <SegmentProvider defaultSelected={['first']} onChangeSelected={onChangeSelected}>
                <SegmentGroup selectionMode="multiple">
                    <SegmentItem value="first" label="First" />
                    <SegmentItem value="second" label="Second" />
                </SegmentGroup>
            </SegmentProvider>,
        );
        const first = page.getByRole('button', { name: 'First' });
        const second = page.getByRole('button', { name: 'Second' });

        await second.click();

        await expect.element(first).toHaveClass(classes.selectedSegmentItem);
        await expect.element(second).toHaveClass(classes.selectedSegmentItem);

        await second.click();

        await expect.element(first).toHaveClass(classes.selectedSegmentItem);
        await expect.element(second).not.toHaveClass(classes.selectedSegmentItem);
        expect(onChangeSelected.mock.calls).toEqual([['second'], ['second']]);
    });
});
