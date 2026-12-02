import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { Steps } from 'src/examples/components/Steps/Steps';

describe('Steps', () => {
    it('reports the item and index selected by the user', async () => {
        const items = [{ title: 'Address' }, { title: 'Payment' }];
        const onChange = vi.fn();
        await render(<Steps items={items} current={0} onChange={onChange} />);

        await page.getByText('Payment').click();

        expect(onChange).toHaveBeenCalledExactlyOnceWith(expect.objectContaining(items[1]), 1, 0);
    });
});
