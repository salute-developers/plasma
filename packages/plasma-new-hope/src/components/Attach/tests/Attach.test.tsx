import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { Attach } from 'src/examples/components/Attach/Attach';

describe('Attach', () => {
    it('forwards the selected files through the native input', async () => {
        const onChange = vi.fn((event: React.ChangeEvent<HTMLInputElement>) =>
            Array.from(event.target.files ?? [], (file) => file.name),
        );
        await render(<Attach id="attachments" multiple onChange={onChange} text="Attach" />);
        const input = document.getElementById('attachments') as HTMLInputElement;

        await userEvent.upload(input, [new File(['a'], 'first.txt'), new File(['b'], 'second.txt')]);

        expect(onChange).toHaveReturnedTimes(1);
        expect(onChange).toHaveReturnedWith(['first.txt', 'second.txt']);
    });

    it('reports the original file and its name parts when a controlled attachment is cleared', async () => {
        const file = new File(['report'], 'report.final.txt', { type: 'text/plain' });
        const onClear = vi.fn();
        const onChange = vi.fn();
        await render(
            <Attach files={[file]} hideButtonOnAttach flow="vertical" onClear={onClear} onChange={onChange} />,
        );

        await page.getByRole('button').click();

        expect(onClear).toHaveBeenCalledExactlyOnceWith(
            expect.objectContaining({ file, filenameWithoutExtension: 'report.final', extension: 'txt' }),
        );
        expect(onClear.mock.calls[0][0].file).toBe(file);
        expect(onChange).not.toHaveBeenCalled();
    });

    it('allows the same file to be selected again after clearing an uncontrolled attachment', async () => {
        const file = new File(['report'], 'report.txt');
        const onChange = vi.fn();
        const onClear = vi.fn();
        await render(
            <Attach id="report" hasAttachment flow="vertical" onChange={onChange} onClear={onClear} text="Attach" />,
        );
        const input = document.getElementById('report') as HTMLInputElement;

        await userEvent.upload(input, file);
        await expect.element(page.getByText('t.txt', { exact: true })).toBeVisible();
        await page.getByRole('button').last().click();

        expect(onClear).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ file }));
        await expect.element(page.getByText('t.txt', { exact: true })).not.toBeInTheDocument();

        await userEvent.upload(input, file);

        expect(onChange).toHaveBeenCalledTimes(2);
        await expect.element(page.getByText('t.txt', { exact: true })).toBeVisible();
    });
});
