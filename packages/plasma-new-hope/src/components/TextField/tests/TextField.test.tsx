import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { TextField } from 'src/examples/components/TextField/TextField';

const getInput = () => page.getByRole('textbox');
const getControl = () => getInput().element() as HTMLInputElement;

describe('TextField', () => {
    describe('onChange', () => {
        it('passes the edited value when typing', async () => {
            const onChange = vi.fn();
            await render(<TextField placeholder="Placeholder" onChange={onChange} />);

            await getInput().fill('t');

            expect(onChange).toHaveBeenCalledTimes(1);
            expect(onChange).toHaveBeenCalledWith(
                expect.objectContaining({ target: expect.objectContaining({ value: 't' }) }),
            );
        });

        it('reports a proposed change while the controlled parent keeps its value', async () => {
            const changes: string[] = [];
            await render(<TextField value="Initial" onChange={(event) => changes.push(event.target.value)} />);

            await getInput().fill('Rejected');

            expect(changes).toEqual(['Rejected']);
            await expect.element(getInput()).toHaveValue('Initial');
        });
    });

    describe('onClick', () => {
        it('forwards the input click event', async () => {
            const onClick = vi.fn();
            await render(<TextField placeholder="Placeholder" onClick={onClick} />);

            await getInput().click();

            expect(onClick).toHaveBeenCalledTimes(1);
            expect(onClick).toHaveBeenCalledWith(expect.objectContaining({ type: 'click' }));
        });
    });

    describe('onFocus / onBlur', () => {
        it('reports one focus on repeated clicks and one blur on Tab', async () => {
            const onFocus = vi.fn();
            const onBlur = vi.fn();
            await render(<TextField onFocus={onFocus} onBlur={onBlur} />);

            await getInput().click();
            await getInput().click();
            await userEvent.tab();

            expect(onFocus).toHaveBeenCalledExactlyOnceWith(
                expect.objectContaining({ type: 'focus', target: getControl() }),
            );
            expect(onBlur).toHaveBeenCalledExactlyOnceWith(
                expect.objectContaining({ type: 'blur', target: getControl() }),
            );
        });
    });

    describe('native form', () => {
        it('makes a required field valid and includes its typed value in FormData', async () => {
            await render(
                <form data-testid="form">
                    <TextField name="field" required />
                </form>,
            );
            const form = page.getByTestId('form').element() as HTMLFormElement;

            expect(form.checkValidity()).toBe(false);

            await getInput().fill('Value');

            expect(form.checkValidity()).toBe(true);
            expect(new FormData(form).get('field')).toBe('Value');
        });
    });

    describe('onSearch', () => {
        it('submits the current text on Enter', async () => {
            const onSearch = vi.fn();
            await render(<TextField onSearch={onSearch} />);

            await getInput().fill('Plasma');

            expect(onSearch).not.toHaveBeenCalled();

            await userEvent.keyboard('{Enter}');

            expect(onSearch).toHaveBeenCalledExactlyOnceWith(
                'Plasma',
                expect.objectContaining({ key: 'Enter', target: getControl() }),
            );
        });
    });

    describe('onChangeChips', () => {
        it('reports the updated chip list and clears the draft on Enter', async () => {
            const onChangeChips = vi.fn();
            const onChange = vi.fn((event: React.ChangeEvent<HTMLInputElement>) => event.target.value);
            await render(
                <TextField
                    enumerationType="chip"
                    chips={['Work']}
                    defaultValue="Home"
                    onChangeChips={onChangeChips}
                    onChange={onChange}
                />,
            );

            await getInput().click();
            await userEvent.keyboard('{Enter}');

            expect(onChangeChips).toHaveBeenCalledExactlyOnceWith(['Work', 'Home']);
            expect(onChange).toHaveReturnedWith('');
            await expect.element(getInput()).toHaveValue('');

            await userEvent.keyboard('{Enter}');

            expect(onChangeChips).toHaveBeenCalledTimes(1);
        });
    });

    it('removes read-only isolation while the hint is open and restores it after close', async () => {
        await render(<TextField readOnly label="Field" hintText="Подсказка" hintTrigger="click" />);
        const root = () => getInput().element().closest('[data-root]') as HTMLElement;

        const hintTarget = document.querySelector('.popover-target');

        expect(hintTarget).not.toBeNull();
        expect(getComputedStyle(root()).isolation).toBe('isolate');

        await userEvent.click(hintTarget as HTMLElement);

        await expect.poll(() => getComputedStyle(root()).isolation).toBe('auto');

        await getInput().click();

        await expect.poll(() => getComputedStyle(root()).isolation).toBe('isolate');
    });

    it('keeps a read-only value unchanged while allowing keyboard focus', async () => {
        const onChange = vi.fn();
        await render(<TextField readOnly value="Saved" onChange={onChange} />);
        const field = page.getByRole('textbox');

        await userEvent.tab();
        await userEvent.keyboard('draft');

        await expect.element(field).toHaveFocus();
        await expect.element(field).toHaveAttribute('readonly');
        await expect.element(field).toHaveValue('Saved');
        expect(onChange).not.toHaveBeenCalled();
    });

    it('excludes a disabled field from keyboard navigation and form data', async () => {
        const onChange = vi.fn();
        await render(
            <form aria-label="Profile">
                <TextField disabled name="message" defaultValue="Saved" onChange={onChange} />
                <button type="button">Done</button>
            </form>,
        );

        await userEvent.tab();
        await userEvent.keyboard('draft');

        await expect.element(page.getByRole('textbox')).toBeDisabled();
        await expect.element(page.getByRole('button', { name: 'Done' })).toHaveFocus();
        expect(
            new FormData(page.getByRole('form', { name: 'Profile' }).element() as HTMLFormElement).has('message'),
        ).toBe(false);
        expect(onChange).not.toHaveBeenCalled();
    });
});
