import React, { useRef } from 'react';
import type { ReactElement } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, onTestFinished, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { Modal } from 'src/examples/components/Modal/Modal';
import { Popover } from 'src/examples/components/Popover/Popover';
import { PopupProvider } from 'src/examples/components/Popup/Popup';
import { Tooltip } from 'src/examples/components/Tooltip/Tooltip';

const getRect = (text: string) => page.getByText(text).element().getBoundingClientRect();

const expectPlacedBelow = async (content: string, target: string) => {
    await expect.element(page.getByText(content)).toBeVisible();
    await expect.poll(() => getRect(content).top - getRect(target).bottom).toBeGreaterThanOrEqual(0);
    await expect
        .poll(() => {
            const contentRect = getRect(content);
            const targetRect = getRect(target);

            return Math.abs(contentRect.left + contentRect.right - targetRect.left - targetRect.right) / 2;
        })
        .toBeLessThanOrEqual(2);
};

describe('Popover', () => {
    it('opens on target click and dismisses on Escape', async () => {
        const onToggle = vi.fn();
        await render(
            <Popover target={<button type="button">Options</button>} trigger="click" onToggle={onToggle} closeOnEsc>
                Preferences
            </Popover>,
        );

        await page.getByRole('button', { name: 'Options' }).click();

        await expect.element(page.getByText('Preferences')).toBeVisible();

        await userEvent.keyboard('{Escape}');

        await expect.element(page.getByText('Preferences')).not.toBeVisible();
        expect(onToggle.mock.calls.map(([opened]) => opened)).toEqual([true, false]);
    });

    it('requests controlled dismissal and waits for the parent to close', async () => {
        const onToggle = vi.fn();
        const popover = (opened: boolean) => (
            <Popover
                opened={opened}
                trigger="click"
                target={<button type="button">Options</button>}
                onToggle={onToggle}
                closeOnEsc
            >
                Preferences
            </Popover>
        );
        const screen = await render(popover(true));

        await expect.element(page.getByText('Preferences')).toBeVisible();
        await userEvent.keyboard('{Escape}');

        expect(onToggle).toHaveBeenCalledExactlyOnceWith(false, expect.objectContaining({ key: 'Escape' }));
        await expect.element(page.getByText('Preferences')).toBeVisible();

        await screen.rerender(popover(false));

        await expect.element(page.getByText('Preferences')).not.toBeVisible();
        expect(onToggle).toHaveBeenCalledTimes(1);
    });

    describe('when mounted opened', () => {
        const mountOpened = async (popover: ReactElement) => {
            const layout = (mounted: boolean) => <div style={{ padding: 200 }}>{mounted && popover}</div>;
            const screen = await render(layout(false));

            await screen.rerender(layout(true));
        };

        it.each([false, true])('is placed below the target, usePortal=%s', async (usePortal) => {
            await mountOpened(
                <Popover
                    opened
                    placement="bottom"
                    usePortal={usePortal}
                    target={<button type="button">Options</button>}
                >
                    Preferences
                </Popover>,
            );

            await expectPlacedBelow('Preferences', 'Options');
        });

        it('is placed below the target passed as ref', async () => {
            const Example = () => {
                const targetRef = useRef<HTMLDivElement>(null);

                return (
                    <>
                        <div ref={targetRef} style={{ position: 'relative' }}>
                            Options
                        </div>
                        <Popover opened placement="bottom" target={targetRef}>
                            Preferences
                        </Popover>
                    </>
                );
            };

            await mountOpened(<Example />);

            await expectPlacedBelow('Preferences', 'Options');
        });

        it('is placed below the target after hydration', async () => {
            const popover = (
                <Popover opened placement="bottom" target={<button type="button">Options</button>}>
                    Preferences
                </Popover>
            );
            const container = document.createElement('div');
            container.style.padding = '200px';
            container.innerHTML = renderToString(popover);
            document.body.appendChild(container);
            const root = hydrateRoot(container, popover);

            onTestFinished(() => {
                root.unmount();
                container.remove();
            });

            await expectPlacedBelow('Preferences', 'Options');
        });

        it('stretches to the bottom of the viewport with stretchHeight', async () => {
            await mountOpened(
                <Popover opened stretchHeight placement="bottom" target={<button type="button">Options</button>}>
                    Preferences
                </Popover>,
            );

            await expectPlacedBelow('Preferences', 'Options');

            const popover = page.getByText('Preferences').element().closest('.popover-root');

            await expect
                .poll(() => Math.abs(window.innerHeight - (popover?.getBoundingClientRect().bottom ?? 0)))
                .toBeLessThanOrEqual(1);
        });

        it('places a Tooltip mounted opened inside its content', async () => {
            await mountOpened(
                <Popover opened placement="bottom" target={<button type="button">Options</button>}>
                    <Tooltip
                        opened
                        placement="bottom"
                        offset={[0, 8]}
                        text="Details"
                        target={<button type="button">Help</button>}
                    />
                </Popover>,
            );

            await expectPlacedBelow('Help', 'Options');
            await expectPlacedBelow('Details', 'Help');
        });

        it.each([false, true])('is placed below the target inside an opened Modal, usePortal=%s', async (usePortal) => {
            const modal = (opened: boolean) => (
                <PopupProvider>
                    <Modal opened={opened}>
                        <div style={{ padding: 100 }}>
                            <Popover
                                opened
                                placement="bottom"
                                usePortal={usePortal}
                                target={<button type="button">Options</button>}
                            >
                                Preferences
                            </Popover>
                        </div>
                    </Modal>
                </PopupProvider>
            );
            const screen = await render(modal(false));

            await screen.rerender(modal(true));

            await expectPlacedBelow('Preferences', 'Options');
        });
    });
});
