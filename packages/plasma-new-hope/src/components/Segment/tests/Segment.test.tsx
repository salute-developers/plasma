import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { SegmentGroup, SegmentItem } from 'src/examples/components/Segment/Segment';

import { classes } from '../tokens';
import { SegmentProvider } from '../SegmentProvider/SegmentProvider';
import { StyledThumb } from '../ui/SegmentGroup/SegmentGroup.styles';

describe('Segment', () => {
    it.each(['horizontal', 'vertical'] as const)(
        'keeps the content aligned when scrolling away from and back to the start in %s orientation',
        async (orientation) => {
            const vertical = orientation === 'vertical';
            await render(
                <SegmentProvider>
                    <SegmentGroup
                        orientation={vertical ? 'vertical' : undefined}
                        style={vertical ? { height: 120 } : { width: 200 }}
                        hasBackground
                    >
                        {Array.from({ length: 8 }, (_, index) => (
                            <SegmentItem key={index} value={String(index)} label={`Segment ${index}`} />
                        ))}
                    </SegmentGroup>
                </SegmentProvider>,
            );
            const first = page.getByRole('button', { name: 'Segment 0' }).element();
            const scroll = first.closest<HTMLElement>(`.${classes.segmentGroupClipScroll}`)!;
            const previous = page.getByRole('button', { name: 'Предыдущий сегмент' });
            const next = page.getByRole('button', { name: 'Следующий сегмент' });
            const getStart = () => first.getBoundingClientRect()[vertical ? 'top' : 'left'];
            const start = getStart();

            scroll.scrollBy(vertical ? { top: 15 } : { left: 15 });

            await expect.element(previous).toBeVisible();
            expect(getStart()).toBe(start - 15);

            scroll.scrollBy(vertical ? { top: -15 } : { left: -15 });

            await expect.element(previous).not.toBeInTheDocument();
            expect(getStart()).toBe(start);

            scroll.scrollTo(vertical ? { top: scroll.scrollHeight } : { left: scroll.scrollWidth });
            await expect.element(next).not.toBeInTheDocument();
            await expect.element(previous).toBeVisible();

            // При резком возврате контент не должен выходить за начало группы даже на один кадр.
            await new Promise(requestAnimationFrame);
            scroll.scrollTo(0, 0);
            await new Promise(requestAnimationFrame);

            expect(getStart()).toBe(start);
            await expect.element(previous).not.toBeInTheDocument();
            expect(getStart()).toBe(start);
        },
    );

    it('aligns the thumb with the latest selection in the first frame after a stretch resize', async () => {
        await render(
            <div data-testid="container" style={{ width: 600 }}>
                <SegmentProvider defaultSelected={['first']}>
                    <SegmentGroup stretch>
                        <SegmentItem value="first" label="First" />
                        <SegmentItem value="second" label="Second" />
                        <SegmentItem value="third" label="Third" />
                    </SegmentGroup>
                </SegmentProvider>
            </div>,
        );
        const container = page.getByTestId('container').element() as HTMLElement;
        const second = page.getByRole('button', { name: 'Second' });
        const thumb = container.querySelector<HTMLElement>(String(StyledThumb))!;

        await second.click();
        // Даём завершиться обновлениям после выбора до изменения ширины.
        await new Promise(requestAnimationFrame);
        await new Promise(requestAnimationFrame);
        const initialWidth = second.element().getBoundingClientRect().width;

        // Читаем геометрию до отложенных из ResizeObserver колбэков следующего кадра.
        container.style.width = '900px';
        await new Promise(requestAnimationFrame);

        const selected = second.element().getBoundingClientRect();
        const indicator = thumb.getBoundingClientRect();
        expect(selected.width).toBeGreaterThan(initialWidth);
        expect(indicator.width).toBe(selected.width);
        expect(indicator.left).toBe(selected.left);
    });

    it('updates the scroll arrows when the segment list grows and shrinks', async () => {
        const group = (labels: string[]) => (
            <SegmentProvider>
                <SegmentGroup style={{ width: 160 }}>
                    {labels.map((label) => (
                        <SegmentItem key={label} value={label} label={label} />
                    ))}
                </SegmentGroup>
            </SegmentProvider>
        );
        const { rerender } = await render(group(['First']));
        const next = page.getByRole('button', { name: 'Следующий сегмент' });
        await expect.element(next).not.toBeInTheDocument();

        await rerender(group(['First', 'Second', 'Third', 'Fourth']));
        await expect.element(next).toBeVisible();

        await rerender(group(['First']));
        await expect.element(next).not.toBeInTheDocument();
    });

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
