import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { Range } from 'src/examples/components/Range/Range';

describe('Range', () => {
    describe('onChangeFirstValue / onChangeSecondValue', () => {
        it('routes each edit to the callback for its endpoint', async () => {
            const first = vi.fn();
            const second = vi.fn();
            await render(
                <Range
                    firstPlaceholder="From"
                    secondPlaceholder="To"
                    onChangeFirstValue={first}
                    onChangeSecondValue={second}
                />,
            );

            await page.getByPlaceholder('From').fill('10');

            expect(first).toHaveBeenCalledExactlyOnceWith(expect.anything(), '10');
            expect(second).not.toHaveBeenCalled();

            await page.getByPlaceholder('To').fill('20');

            expect(second).toHaveBeenCalledExactlyOnceWith(expect.anything(), '20');
            expect(first).toHaveBeenCalledTimes(1);
        });
    });

    describe('onFocus / onBlur of fields', () => {
        it('routes focus and blur events to the corresponding endpoint', async () => {
            const focusFirst = vi.fn();
            const blurFirst = vi.fn();
            const focusSecond = vi.fn();
            const blurSecond = vi.fn();
            await render(
                <>
                    <Range
                        firstPlaceholder="From"
                        secondPlaceholder="To"
                        onFocusFirstTextfield={focusFirst}
                        onBlurFirstTextfield={blurFirst}
                        onFocusSecondTextfield={focusSecond}
                        onBlurSecondTextfield={blurSecond}
                    />
                    <button type="button">Done</button>
                </>,
            );
            const from = page.getByPlaceholder('From');
            const to = page.getByPlaceholder('To');

            await from.click();

            expect(focusFirst).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ target: from.element() }));
            expect(focusSecond).not.toHaveBeenCalled();

            await to.click();

            expect(blurFirst).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ target: from.element() }));
            expect(focusSecond).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ target: to.element() }));
            expect(blurSecond).not.toHaveBeenCalled();

            await page.getByRole('button', { name: 'Done' }).click();

            expect(blurSecond).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ target: to.element() }));
        });
    });

    describe('onSearchFirstValue / onSearchSecondValue', () => {
        it('submits only the active endpoint and its value on Enter', async () => {
            const first = vi.fn();
            const second = vi.fn();
            await render(
                <Range
                    firstPlaceholder="From"
                    secondPlaceholder="To"
                    onSearchFirstValue={first}
                    onSearchSecondValue={second}
                />,
            );
            const from = page.getByPlaceholder('From');
            const to = page.getByPlaceholder('To');

            await from.fill('10');

            expect(first).not.toHaveBeenCalled();

            await userEvent.keyboard('{Enter}');

            expect(first).toHaveBeenCalledExactlyOnceWith(
                expect.objectContaining({ target: from.element(), key: 'Enter' }),
                '10',
            );
            expect(second).not.toHaveBeenCalled();

            await to.fill('20');
            await userEvent.keyboard('{Enter}');

            expect(second).toHaveBeenCalledExactlyOnceWith(
                expect.objectContaining({ target: to.element(), key: 'Enter' }),
                '20',
            );
            expect(first).toHaveBeenCalledTimes(1);
        });
    });

    it('keeps controlled endpoints until the parent accepts the edited value', async () => {
        const first = vi.fn();
        const second = vi.fn();
        const range = (firstValue: string, secondValue: string) => (
            <Range
                firstPlaceholder="From"
                secondPlaceholder="To"
                firstValue={firstValue}
                secondValue={secondValue}
                onChangeFirstValue={first}
                onChangeSecondValue={second}
            />
        );
        const screen = await render(range('10', '20'));

        await page.getByPlaceholder('To').fill('30');

        expect(second).toHaveBeenCalledExactlyOnceWith(expect.anything(), '30');
        expect(first).not.toHaveBeenCalled();
        await expect.element(page.getByPlaceholder('To')).toHaveValue('20');

        await screen.rerender(range('10', '30'));

        await expect.element(page.getByPlaceholder('From')).toHaveValue('10');
        await expect.element(page.getByPlaceholder('To')).toHaveValue('30');
        expect(second).toHaveBeenCalledTimes(1);
    });

    it('keeps both read-only endpoints unchanged during keyboard editing', async () => {
        const first = vi.fn();
        const second = vi.fn();
        await render(
            <Range
                readOnly
                firstValue="10"
                secondValue="20"
                firstPlaceholder="From"
                secondPlaceholder="To"
                onChangeFirstValue={first}
                onChangeSecondValue={second}
            />,
        );

        await userEvent.tab();
        await userEvent.keyboard('9');
        await userEvent.tab();
        await userEvent.keyboard('9');

        await expect.element(page.getByPlaceholder('From')).toHaveValue('10');
        await expect.element(page.getByPlaceholder('To')).toHaveValue('20');
        await expect.element(page.getByPlaceholder('From')).toHaveAttribute('readonly');
        await expect.element(page.getByPlaceholder('To')).toHaveAttribute('readonly');
        expect(first).not.toHaveBeenCalled();
        expect(second).not.toHaveBeenCalled();
    });

    it('disables both endpoints and skips them in keyboard navigation', async () => {
        const first = vi.fn();
        const second = vi.fn();
        await render(
            <>
                <Range
                    disabled
                    firstPlaceholder="From"
                    secondPlaceholder="To"
                    onChangeFirstValue={first}
                    onChangeSecondValue={second}
                />
                <button type="button">Done</button>
            </>,
        );

        await userEvent.tab();
        await userEvent.keyboard('9');

        await expect.element(page.getByPlaceholder('From')).toBeDisabled();
        await expect.element(page.getByPlaceholder('To')).toBeDisabled();
        await expect.element(page.getByRole('button', { name: 'Done' })).toHaveFocus();
        expect(first).not.toHaveBeenCalled();
        expect(second).not.toHaveBeenCalled();
    });
});
