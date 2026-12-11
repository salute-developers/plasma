import React from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';

import { TextField } from '../TextField';

const getInput = () => page.getByRole('textbox');

describe('TextField runtime props', () => {
    it('uses _runtimeProps.labelPlacement for structure while preserving the label value', async () => {
        await render(
            <TextField label={{ value: 'Имя', placement: 'outer' }} _runtimeProps={{ labelPlacement: 'inner' }} />,
        );

        await expect.element(getInput()).toHaveAccessibleName('Имя');
        expect(document.querySelector('label')).toBeTruthy();
        expect(document.querySelector('[data-label-placement="inner"]')).toBeTruthy();
    });

    it('allows inner structure on xs when the configuration supplies it at runtime', async () => {
        await render(
            <TextField
                label={{ value: 'Имя', placement: 'outer' }}
                _runtimeProps={{ labelPlacement: 'inner' }}
                placeholder="Введите имя"
                size="xs"
            />,
        );

        expect(document.querySelector('[data-label-placement="inner"]')).toBeTruthy();
        await expect.element(getInput()).toBeVisible();
    });

    it('can remove the visible label without removing its accessible name', async () => {
        await render(
            <TextField label={{ value: 'Имя', placement: 'outer' }} _runtimeProps={{ labelPlacement: 'none' }} />,
        );

        await expect.element(getInput()).toHaveAccessibleName('Имя');
        expect(document.querySelector('label')).toBeNull();
        expect(document.querySelector('[data-label-placement]')).toBeNull();
    });
});
