import React from 'react';
import type { ComponentProps } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { Editable, typographyVariants } from 'src/examples/components/Editable/Editable';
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
        });

        it('stays visible when the empty field is focused', async () => {
            await render(<Editable textComponent={H5} placeholder={placeholderText} />);

            getTextBox().element().focus();

            await expect.element(getTextBox()).toHaveFocus();
            await expect.element(getTextBox()).toHaveAccessibleName(placeholderText);
            await expect.element(getPlaceholder()).toBeVisible();
        });

        it('stays visible when the empty multiline field is focused', async () => {
            await render(<Editable textComponent={H5} placeholder={placeholderText} multiline />);

            getTextBox().element().focus();

            await expect.element(getTextBox()).toHaveFocus();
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
            vi.spyOn(navigator.clipboard, 'writeText').mockImplementation(() => {
                throw new Error('clipboard unavailable');
            });

            await render(<Editable textComponent={H5} placeholder={placeholderText} />);

            getTextBox().element().focus();
            paste('Заголовок');

            await expect.element(getTextBox()).toHaveTextContent('Заголовок');
            await expect.element(getPlaceholder()).not.toBeInTheDocument();
        });
    });

    describe('maxLength / onChange', () => {
        it('reports edits and reverts input beyond maxLength', async () => {
            const onChange = vi.fn();
            await render(
                <Editable textComponent={typographyVariants.Body} value="AB" maxLength={3} onChange={onChange} />,
            );
            const input = page.getByRole('textbox');

            await input.click();
            // Focus selects the content in a deferred task; wait before editing it.
            await expect.poll(() => window.getSelection()?.toString()).toBe('AB');

            await input.fill('ABC');

            await expect.element(input).toHaveTextContent(/^ABC$/);
            expect(onChange).toHaveBeenCalledTimes(1);

            await userEvent.keyboard('{End}D');

            await expect.element(input).toHaveTextContent(/^ABC$/);
            expect(onChange).toHaveBeenCalledTimes(1);
        });
    });

    describe('onBlur', () => {
        it('reports when editing ends without emitting a change for focus alone', async () => {
            const onBlur = vi.fn();
            const onChange = vi.fn();
            await render(
                <>
                    <Editable
                        textComponent={typographyVariants.Body}
                        value="Draft"
                        onBlur={onBlur}
                        onChange={onChange}
                    />
                    <button type="button">Done</button>
                </>,
            );
            const field = page.getByRole('textbox');

            await field.click();
            await page.getByRole('button', { name: 'Done' }).click();

            expect(onBlur).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ target: field.element() }));
            expect(onChange).not.toHaveBeenCalled();
        });
    });

    describe('onPaste', () => {
        it('pastes clipboard text as one line and forwards the paste event', async () => {
            const onPaste = vi.fn();
            const onChange = vi.fn();
            await render(
                <Editable
                    textComponent={typographyVariants.Body}
                    value="Draft"
                    onPaste={onPaste}
                    onChange={onChange}
                />,
            );
            const field = page.getByRole('textbox');

            await field.click();
            await userEvent.keyboard('{ControlOrMeta>}a{/ControlOrMeta}');

            const clipboardData = new DataTransfer();

            clipboardData.setData('text/plain', 'First\nSecond');
            field
                .element()
                .dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData }));

            await expect.element(field).toHaveTextContent(/^FirstSecond$/);
            expect(onPaste).toHaveBeenCalledExactlyOnceWith(
                expect.objectContaining({ target: field.element(), clipboardData }),
            );
            expect(onChange).toHaveBeenCalledTimes(1);
        });
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });
});
