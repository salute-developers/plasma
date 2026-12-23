import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { Radiobox } from 'src/examples/components/Radiobox/Radiobox';

describe('Radiobox', () => {
    it('switches the selected radio in a named group and reports only the new selection', async () => {
        const onChange = vi.fn((event: React.ChangeEvent<HTMLInputElement>) => event.target.value);
        await render(
            <>
                <Radiobox label="Email" name="channel" value="email" defaultChecked onChange={onChange} />
                <Radiobox label="Phone" name="channel" value="phone" onChange={onChange} />
            </>,
        );

        await page.getByText('Phone').click();
        await page.getByText('Phone').click();

        await expect.element(page.getByRole('radio', { name: 'Phone' })).toBeChecked();
        await expect.element(page.getByRole('radio', { name: 'Email' })).not.toBeChecked();
        expect(onChange).toHaveReturnedTimes(1);
        expect(onChange).toHaveReturnedWith('phone');
    });

    it('skips a disabled option during keyboard selection and submits the selected radio', async () => {
        const onChange = vi.fn((event: React.ChangeEvent<HTMLInputElement>) => event.target.value);
        await render(
            <form aria-label="Delivery">
                <Radiobox label="Email" name="channel" value="email" defaultChecked onChange={onChange} />
                <Radiobox label="Phone" name="channel" value="phone" disabled onChange={onChange} />
                <Radiobox label="Post" name="channel" value="post" onChange={onChange} />
            </form>,
        );

        await userEvent.tab();
        await userEvent.keyboard('{ArrowRight}');

        await expect.element(page.getByRole('radio', { name: 'Post' })).toBeChecked();
        expect(onChange.mock.results.map(({ value }) => value)).toEqual(['post']);

        const form = page.getByRole('form', { name: 'Delivery' }).element() as HTMLFormElement;

        expect(new FormData(form).getAll('channel')).toEqual(['post']);
    });
});
