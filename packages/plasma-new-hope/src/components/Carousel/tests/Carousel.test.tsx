import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { Button } from 'src/examples/components/Button/Button';
import { Carousel } from 'src/examples/components/Carousel/Carousel';

describe('Carousel', () => {
    it('reports the adjacent slide index in both directions', async () => {
        const onChangeIndex = vi.fn();
        await render(
            <Carousel onChangeIndex={onChangeIndex} paginationOptions={{ disabled: true }}>
                <div>First</div>
                <div>Second</div>
            </Carousel>,
        );

        // With two slides and looping disabled, only the available direction has a button.
        await page.getByRole('button').click();
        await page.getByRole('button').click();

        expect(onChangeIndex.mock.calls).toEqual([[1], [0]]);
    });

    it('proposes a controlled index and waits for the parent before moving the controls', async () => {
        const onChangeIndex = vi.fn();
        const carousel = (index: number) => (
            <Carousel index={index} onChangeIndex={onChangeIndex} paginationOptions={{ disabled: true }}>
                <div>First</div>
                <div>Second</div>
                <div>Third</div>
            </Carousel>
        );
        const screen = await render(carousel(0));

        await page.getByRole('button').click();

        expect(onChangeIndex).toHaveBeenCalledExactlyOnceWith(1);
        expect(page.getByRole('button').elements()).toHaveLength(1);

        await screen.rerender(carousel(1));

        await expect.poll(() => page.getByRole('button').elements()).toHaveLength(2);
        expect(onChangeIndex).toHaveBeenCalledTimes(1);
    });

    it('wraps from the initial last slide to the first slide when looping', async () => {
        const onChangeIndex = vi.fn();
        await render(
            <Carousel defaultIndex={2} loop onChangeIndex={onChangeIndex} paginationOptions={{ disabled: true }}>
                <div>First</div>
                <div>Second</div>
                <div>Third</div>
            </Carousel>,
        );

        await page.getByRole('button').last().click();

        expect(onChangeIndex).toHaveBeenCalledExactlyOnceWith(0);
    });

    describe('swipeEnabled', () => {
        it('calls the nested button handler on click', async () => {
            const onClick = vi.fn();
            await render(
                <div style={{ width: 320 }}>
                    <Carousel swipeEnabled controlArrowsDisabled paginationOptions={{ disabled: true }}>
                        <Button text="Slide action" stretch onClick={onClick} />
                        <div>Second slide</div>
                    </Carousel>
                </div>,
            );

            await page.getByRole('button', { name: 'Slide action' }).click();

            expect(onClick).toHaveBeenCalledTimes(1);
        });

        it('calls the nested link handler on click', async () => {
            const onClick = vi.fn();
            await render(
                <div style={{ width: 320 }}>
                    <Carousel swipeEnabled controlArrowsDisabled paginationOptions={{ disabled: true }}>
                        <a
                            href="#slide-action"
                            onClick={(event) => {
                                event.preventDefault();
                                onClick();
                            }}
                        >
                            Slide link
                        </a>
                        <div>Second slide</div>
                    </Carousel>
                </div>,
            );

            await page.getByRole('link', { name: 'Slide link' }).click();

            expect(onClick).toHaveBeenCalledTimes(1);
        });

        it('moves to the next slide after a horizontal drag released outside the carousel', async () => {
            const onClick = vi.fn();
            const onChangeIndex = vi.fn();
            await render(
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <Button text="Drop here" />
                    <div style={{ width: 320 }}>
                        <Carousel
                            swipeEnabled
                            fullWidth
                            controlArrowsDisabled
                            paginationOptions={{ disabled: true }}
                            onChangeIndex={onChangeIndex}
                        >
                            <Button text="Slide action" stretch onClick={onClick} />
                            <div>Second slide</div>
                        </Carousel>
                    </div>
                </div>,
            );

            await userEvent.dragAndDrop(
                page.getByRole('button', { name: 'Slide action' }),
                page.getByRole('button', { name: 'Drop here' }),
            );

            await expect.poll(() => onChangeIndex.mock.calls).toEqual([[1]]);
            expect(onClick).not.toHaveBeenCalled();
        });

        it('moves to the next slide and skips the nested button click when the drag ends on that button', async () => {
            const onClick = vi.fn();
            const onChangeIndex = vi.fn();
            await render(
                <div style={{ width: 320 }}>
                    <Carousel
                        swipeEnabled
                        fullWidth
                        controlArrowsDisabled
                        paginationOptions={{ disabled: true }}
                        onChangeIndex={onChangeIndex}
                    >
                        <Button text="Slide action" stretch onClick={onClick} />
                        <div>Second slide</div>
                    </Carousel>
                </div>,
            );

            const actionButton = page.getByRole('button', { name: 'Slide action' });
            const actionElement = actionButton.element();
            const { width, height } = actionElement.getBoundingClientRect();
            let releasedOnAction = false;
            const trackRelease = (event: PointerEvent) => {
                const target = document.elementFromPoint(event.clientX, event.clientY);

                releasedOnAction = target instanceof Element && target.closest('button') === actionElement;
            };

            window.addEventListener('pointerup', trackRelease, true);

            try {
                await userEvent.dragAndDrop(actionButton, actionButton, {
                    sourcePosition: { x: width - 16, y: height / 2 },
                    targetPosition: { x: 16, y: height / 2 },
                    steps: 12,
                });

                await expect.poll(() => onChangeIndex.mock.calls).toEqual([[1]]);
                expect(releasedOnAction).toBe(true);
                expect(onClick).not.toHaveBeenCalled();
            } finally {
                window.removeEventListener('pointerup', trackRelease, true);
            }
        });

        it('changes the slide after a drag when onPointerUp stops propagation', async () => {
            const onChangeIndex = vi.fn();
            await render(
                <div style={{ width: 320 }}>
                    <Carousel
                        swipeEnabled
                        fullWidth
                        controlArrowsDisabled
                        paginationOptions={{ disabled: true }}
                        onChangeIndex={onChangeIndex}
                        onPointerUp={(event) => event.stopPropagation()}
                    >
                        <Button text="Slide action" stretch />
                        <div>Second slide</div>
                    </Carousel>
                </div>,
            );

            const actionButton = page.getByRole('button', { name: 'Slide action' });
            const { width, height } = actionButton.element().getBoundingClientRect();

            await userEvent.dragAndDrop(actionButton, actionButton, {
                sourcePosition: { x: width - 16, y: height / 2 },
                targetPosition: { x: 16, y: height / 2 },
                steps: 12,
            });

            await expect.poll(() => onChangeIndex.mock.calls).toEqual([[1]]);
        });

        it('changes the slide after a drag when onPointerMove stops propagation', async () => {
            const onChangeIndex = vi.fn();
            await render(
                <div style={{ width: 320 }}>
                    <Carousel
                        swipeEnabled
                        fullWidth
                        controlArrowsDisabled
                        paginationOptions={{ disabled: true }}
                        onChangeIndex={onChangeIndex}
                        onPointerMove={(event) => event.stopPropagation()}
                    >
                        <Button text="Slide action" stretch />
                        <div>Second slide</div>
                    </Carousel>
                </div>,
            );

            const actionButton = page.getByRole('button', { name: 'Slide action' });
            const { width, height } = actionButton.element().getBoundingClientRect();

            await userEvent.dragAndDrop(actionButton, actionButton, {
                sourcePosition: { x: width - 16, y: height / 2 },
                targetPosition: { x: 16, y: height / 2 },
                steps: 12,
            });

            await expect.poll(() => onChangeIndex.mock.calls).toEqual([[1]]);
        });

        it('keeps the active drag when a second primary pointer starts and ends', async () => {
            const onChangeIndex = vi.fn();
            await render(
                <div style={{ width: 320 }}>
                    <Carousel
                        swipeEnabled
                        fullWidth
                        controlArrowsDisabled
                        paginationOptions={{ disabled: true }}
                        onChangeIndex={onChangeIndex}
                    >
                        <Button text="Slide action" stretch />
                        <div>Second slide</div>
                    </Carousel>
                </div>,
            );

            const actionButton = page.getByRole('button', { name: 'Slide action' });
            const button = actionButton.element();
            const rect = button.getBoundingClientRect();
            const startX = rect.left + rect.width - 16;
            const y = rect.top + rect.height / 2;
            const scroller = Array.from(document.querySelectorAll('div')).find(
                (element) => element.scrollWidth > element.clientWidth + 10,
            );

            if (!scroller) {
                throw new Error('Carousel scroller not found');
            }

            const dispatchPointer = (target: EventTarget, type: string, init: PointerEventInit) => {
                target.dispatchEvent(
                    new PointerEvent(type, {
                        bubbles: true,
                        cancelable: true,
                        ...init,
                    }),
                );
            };

            dispatchPointer(button, 'pointerdown', {
                pointerId: 1,
                pointerType: 'mouse',
                isPrimary: true,
                button: 0,
                buttons: 1,
                clientX: startX,
                clientY: y,
            });
            dispatchPointer(window, 'pointermove', {
                pointerId: 1,
                pointerType: 'mouse',
                isPrimary: true,
                button: 0,
                buttons: 1,
                clientX: startX - 48,
                clientY: y,
            });

            const scrollAfterLock = scroller.scrollLeft;
            expect(scrollAfterLock).toBeGreaterThan(0);

            dispatchPointer(button, 'pointerdown', {
                pointerId: 2,
                pointerType: 'touch',
                isPrimary: true,
                button: 0,
                buttons: 1,
                clientX: startX - 48,
                clientY: y,
            });
            dispatchPointer(window, 'pointerup', {
                pointerId: 2,
                pointerType: 'touch',
                isPrimary: true,
                button: 0,
                buttons: 0,
                clientX: startX - 48,
                clientY: y,
            });
            dispatchPointer(window, 'pointermove', {
                pointerId: 1,
                pointerType: 'mouse',
                isPrimary: true,
                button: 0,
                buttons: 1,
                clientX: startX - 240,
                clientY: y,
            });

            expect(scroller.scrollLeft).toBeGreaterThan(scrollAfterLock);

            dispatchPointer(window, 'pointerup', {
                pointerId: 1,
                pointerType: 'mouse',
                isPrimary: true,
                button: 0,
                buttons: 0,
                clientX: startX - 240,
                clientY: y,
            });

            await expect.poll(() => onChangeIndex.mock.calls).toEqual([[1]]);
            await expect.poll(() => scroller.style.scrollSnapType).toBe('');
        });
    });
});
