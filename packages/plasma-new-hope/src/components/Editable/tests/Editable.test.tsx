import React from 'react';
import type { ComponentProps } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { Editable } from 'src/examples/components/Editable/Editable';
import { Heading } from 'src/examples/components/typography/components/Heading/Heading';

const H5 = React.forwardRef<HTMLDivElement, ComponentProps<typeof Heading>>((props, ref) => (
    <Heading {...props} ref={ref} size="h5" />
));

const placeholderText = 'Введите название';

const getTextBox = () => page.getByRole('textbox');
const getPlaceholder = () => page.getByText(placeholderText, { exact: true });

const paste = (text: string) => {
    // https://github.com/cypress-io/cypress/issues/2386#issuecomment-613374266
    const event = Object.assign(new Event('paste', { bubbles: true, cancelable: true }), {
        clipboardData: {
            getData: () => text,
        },
    });

    getTextBox().element().dispatchEvent(event);
};

describe('Editable', () => {
    describe('placeholder', () => {
        it('is visible when the value is empty and the field is not focused', async () => {
            await render(<Editable textComponent={H5} placeholder={placeholderText} />);

            await expect.element(getPlaceholder()).toBeVisible();
            expect(getComputedStyle(getTextBox().element()).minWidth).toBe('0px');
        });

        it('stays visible when the empty field is focused', async () => {
            await render(<Editable textComponent={H5} placeholder={placeholderText} />);

            getTextBox().element().focus();

            await expect.element(getTextBox()).toHaveFocus();
            // без ненулевой ширины Chromium не отрисовывает каретку в пустом contenteditable
            expect(getComputedStyle(getTextBox().element()).minWidth).toBe('1px');
            await expect.element(getPlaceholder()).toBeVisible();
        });

        it('keeps the caret box in multiline mode when the empty field is focused', async () => {
            await render(<Editable textComponent={H5} placeholder={placeholderText} multiline />);

            getTextBox().element().focus();

            await expect.element(getTextBox()).toHaveFocus();
            expect(getComputedStyle(getTextBox().element()).minWidth).toBe('1px');
            await expect.element(getPlaceholder()).toBeVisible();
        });

        it('hides after typing and shows again when the text is cleared', async () => {
            await render(<Editable textComponent={H5} placeholder={placeholderText} />);

            getTextBox().element().focus();
            await userEvent.keyboard('Заголовок');

            await expect.element(getPlaceholder()).not.toBeInTheDocument();

            await userEvent.keyboard('{ControlOrMeta>}a{/ControlOrMeta}{Backspace}');

            await expect.element(getTextBox()).toHaveTextContent('');
            await expect.element(getPlaceholder()).toBeVisible();
        });

        it('is hidden while the value is set and shown after the value becomes empty', async () => {
            const screen = await render(
                <Editable textComponent={H5} value="Заголовок" placeholder={placeholderText} />,
            );

            await expect.element(getPlaceholder()).not.toBeInTheDocument();

            await screen.rerender(<Editable textComponent={H5} value="" placeholder={placeholderText} />);

            await expect.element(getPlaceholder()).toBeVisible();
        });

        it('stays visible when pasting beyond maxLength into an empty field', async () => {
            await render(<Editable textComponent={H5} placeholder={placeholderText} maxLength={5} />);

            getTextBox().element().focus();
            paste('Длинный текст');

            await expect.element(getTextBox()).toHaveTextContent('');
            await expect.element(getPlaceholder()).toBeVisible();
        });

        it('hides after paste fallback that writes textContent without an input event', async () => {
            vi.spyOn(document, 'queryCommandSupported').mockReturnValue(false);
            Object.defineProperty(navigator, 'clipboard', {
                configurable: true,
                value: {
                    writeText: () => {
                        throw new Error('clipboard unavailable');
                    },
                },
            });

            await render(<Editable textComponent={H5} placeholder={placeholderText} />);

            getTextBox().element().focus();
            paste('Заголовок');

            await expect.element(getTextBox()).toHaveTextContent('Заголовок');
            await expect.element(getPlaceholder()).not.toBeInTheDocument();
        });
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });
});
