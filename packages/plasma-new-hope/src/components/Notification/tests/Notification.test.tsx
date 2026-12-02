import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { Notification } from 'src/examples/components/Notification/Notification';

describe('Notification', () => {
    it('announces a status and exposes an optional close button', async () => {
        const onCloseButtonClick = vi.fn();
        const { rerender } = await render(<Notification title="Uploaded" onCloseButtonClick={onCloseButtonClick} />);
        const status = page.getByRole('status');

        await expect.element(status).toHaveAttribute('aria-live', 'polite');

        await status.getByRole('button').click();

        expect(onCloseButtonClick).toHaveBeenCalledTimes(1);

        await rerender(<Notification title="Uploaded" showCloseIcon={false} />);

        await expect.element(status.getByRole('button')).not.toBeInTheDocument();
    });
});
