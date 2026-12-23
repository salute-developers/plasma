import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { Toast } from 'src/examples/components/Toast/Toast';

describe('Toast', () => {
    it('announces alerts assertively and calls the close handler', async () => {
        const onCloseButtonClick = vi.fn();
        await render(<Toast role="alert" text="Save failed" hasClose onCloseButtonClick={onCloseButtonClick} />);
        const alert = page.getByRole('alert');

        await expect.element(alert).toHaveTextContent('Save failed');
        await expect.element(alert).toHaveAttribute('aria-live', 'assertive');

        await alert.getByRole('button').click();

        expect(onCloseButtonClick).toHaveBeenCalledTimes(1);
    });
});
