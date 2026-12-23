import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { File } from 'src/examples/components/File/File';

describe('File', () => {
    it('calls only the cancel handler when cancelling an upload', async () => {
        const onCancel = vi.fn();
        const onActionClick = vi.fn();
        const props = { filename: 'report.pdf', onCancel, onActionClick, actionContent: 'Open' };
        await render(<File {...props} isLoading />);

        await page.getByRole('button', { name: 'Cancel' }).click();

        expect(onCancel).toHaveBeenCalledTimes(1);
        expect(onActionClick).not.toHaveBeenCalled();
    });

    it('calls the action handler when opening a completed file', async () => {
        const onCancel = vi.fn();
        const onActionClick = vi.fn();
        const props = { filename: 'report.pdf', onCancel, onActionClick, actionContent: 'Open' };
        await render(<File {...props} />);

        await page.getByText('Open').click();

        expect(onActionClick).toHaveBeenCalledTimes(1);
        expect(onCancel).not.toHaveBeenCalled();
    });
});
