import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { Accordion, AccordionItem } from 'src/examples/components/Accordion/Accordion';

describe('Accordion', () => {
    it('reports the item index when the same panel opens and closes', async () => {
        const onChange = vi.fn();
        await render(
            <Accordion onChange={onChange}>
                <AccordionItem title="Billing">Invoices</AccordionItem>
            </Accordion>,
        );
        const heading = page.getByRole('tab', { name: 'Billing' });

        await heading.click();

        await expect.element(page.getByText('Invoices')).toBeVisible();

        await heading.click();

        expect(onChange.mock.calls).toEqual([
            [0, true],
            [0, false],
        ]);
    });

    it('replaces the initially open panel when another panel is activated with Enter in singleActive mode', async () => {
        const onChange = vi.fn();
        await render(
            <Accordion singleActive defaultActiveEventKey={[0]} onChange={onChange}>
                <AccordionItem title="First">First content</AccordionItem>
                <AccordionItem title="Second">Second content</AccordionItem>
            </Accordion>,
        );
        const first = page.getByRole('tab', { name: 'First' });
        const second = page.getByRole('tab', { name: 'Second' });
        await expect.element(first).toHaveAttribute('aria-expanded', 'true');

        await userEvent.tab();
        await userEvent.tab();
        await expect.element(second).toHaveFocus();
        await userEvent.keyboard('{Enter}');

        await expect.element(first).toHaveAttribute('aria-expanded', 'false');
        await expect.element(second).toHaveAttribute('aria-expanded', 'true');
        expect(onChange).toHaveBeenCalledExactlyOnceWith(1, true);
    });

    it('ignores keyboard activation when the whole accordion is disabled', async () => {
        const onChange = vi.fn();
        await render(
            <Accordion disabled onChange={onChange}>
                <AccordionItem title="Billing">Invoices</AccordionItem>
            </Accordion>,
        );

        await userEvent.tab();
        await userEvent.keyboard('{Enter}');

        await expect.element(page.getByRole('tab', { name: 'Billing' })).toHaveAttribute('aria-expanded', 'false');
        expect(onChange).not.toHaveBeenCalled();
    });
});
