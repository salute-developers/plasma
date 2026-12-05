import React from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { TextFieldGroup } from 'src/examples/components/TextFieldGroup/TextFieldGroup';
import { TextField } from 'src/examples/components/TextField/TextField';

describe('TextFieldGroup', () => {
    it('keeps both fields independently editable and in form submission order', async () => {
        await render(
            <form aria-label="Address">
                <TextFieldGroup>
                    <TextField name="street" label="Street" />
                    <TextField name="city" label="City" />
                </TextFieldGroup>
            </form>,
        );
        const street = page.getByRole('textbox', { name: 'Street' });
        const city = page.getByRole('textbox', { name: 'City' });

        await street.fill('Main');
        await userEvent.tab();

        await expect.element(city).toHaveFocus();

        await city.fill('Paris');

        const form = page.getByRole('form', { name: 'Address' }).element() as HTMLFormElement;

        expect(Array.from(new FormData(form))).toEqual([
            ['street', 'Main'],
            ['city', 'Paris'],
        ]);
    });
});
