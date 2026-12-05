import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { Note } from 'src/examples/components/Note/Note';

describe('Note', () => {
    it('exposes a close action only when requested', async () => {
        const onCloseButtonClick = vi.fn();
        const { rerender } = await render(<Note title="Reminder" hasClose onCloseButtonClick={onCloseButtonClick} />);

        await page.getByRole('button').click();

        expect(onCloseButtonClick).toHaveBeenCalledTimes(1);

        await rerender(<Note title="Reminder" />);

        await expect.element(page.getByRole('button')).not.toBeInTheDocument();
    });
});
