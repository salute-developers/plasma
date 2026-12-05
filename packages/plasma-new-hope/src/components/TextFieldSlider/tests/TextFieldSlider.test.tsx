import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { TextFieldSlider } from 'src/examples/components/TextFieldSlider/TextFieldSlider';

describe('TextFieldSlider', () => {
    it('reports the tick value to the slider and shared callbacks', async () => {
        const onChange = vi.fn();
        const onChangeSlider = vi.fn();
        await render(
            <TextFieldSlider
                min={0}
                max={100}
                defaultValue={0}
                scaleTicks={[0, 50, 100]}
                onChange={onChange}
                onChangeSlider={onChangeSlider}
            />,
        );

        await page.getByText('50', { exact: true }).click();

        expect(onChangeSlider).toHaveBeenCalledExactlyOnceWith({ raw: 50, formatted: '50' });
        expect(onChange).toHaveBeenCalledExactlyOnceWith(undefined, { raw: 50, formatted: '50' });
    });

    it('reports a typed value to the text field and shared callbacks only', async () => {
        const onChange = vi.fn();
        const onChangeSlider = vi.fn();
        const onChangeTextField = vi.fn();
        await render(
            <TextFieldSlider
                min={0}
                max={100}
                onChange={onChange}
                onChangeTextField={onChangeTextField}
                onChangeSlider={onChangeSlider}
            />,
        );
        const field = page.getByRole('textbox');

        await field.fill('42');

        const values = { raw: '42', formatted: '42' };

        expect(onChangeTextField).toHaveBeenCalledExactlyOnceWith(values);
        expect(onChange).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ target: field.element() }), values);
        expect(onChangeSlider).not.toHaveBeenCalled();
    });
});
