import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { Tour } from 'src/examples/components/Tour/Tour';

describe('Tour', () => {
    it('requests the next step from a custom step action', async () => {
        const onChange = vi.fn();
        const steps = [
            { target: '#name', title: 'Name' },
            { target: '#email', title: 'Email' },
        ];
        await render(
            <>
                <input id="name" />
                <input id="email" />
                <Tour
                    open
                    current={0}
                    steps={steps}
                    onChange={onChange}
                    renderStep={(index, _, __, step, goToStep) => (
                        <button type="button" onClick={() => goToStep(index + 1)}>
                            {step.title}
                        </button>
                    )}
                />
            </>,
        );

        await page.getByRole('button', { name: 'Name' }).click();

        expect(onChange).toHaveBeenCalledExactlyOnceWith(1);
    });

    it('reports dismissal once on Escape without requesting another step', async () => {
        const onClose = vi.fn();
        const onChange = vi.fn();
        await render(
            <>
                <input id="email" />
                <Tour
                    defaultOpen
                    renderStep={(_, __, ___, step) => <span>{step.title}</span>}
                    steps={[{ target: '#email', title: 'Email' }]}
                    onClose={onClose}
                    onChange={onChange}
                />
            </>,
        );

        await expect.element(page.getByText('Email', { exact: true })).toBeVisible();

        await userEvent.keyboard('{Escape}');

        await expect.element(page.getByText('Email', { exact: true })).not.toBeInTheDocument();

        await userEvent.keyboard('{Escape}');

        expect(onClose).toHaveBeenCalledTimes(1);
        expect(onChange).not.toHaveBeenCalled();
    });
});
