import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { Dropzone } from 'src/examples/components/Dropzone/Dropzone';

import { DropzoneHandlerOverlay } from '../Dropzone.styles';

const dropSurface = () => document.querySelector<HTMLElement>(String(DropzoneHandlerOverlay))!;

describe('Dropzone', () => {
    describe('onChoseFiles', () => {
        it('reports the selected file to onChoseFiles', async () => {
            const file = new File(['report'], 'report.txt', { type: 'text/plain' });
            const onChoseFiles = vi.fn();
            await render(<Dropzone aria-label="Upload report" onChoseFiles={onChoseFiles} />);

            await page.getByLabelText('Upload report').upload(file);

            await expect.poll(() => onChoseFiles.mock.calls.length).toBe(1);

            const [result] = onChoseFiles.mock.calls[0];

            expect(result.acceptedFiles.map((accepted: File) => accepted.name)).toEqual(['report.txt']);
        });
    });

    describe('validator / onDrop', () => {
        it('reports the validator result to the drop handler only', async () => {
            const file = new File(['binary'], 'image.bin');
            const rejected = { acceptedFiles: [], rejectedFiles: [file], error: 'Unsupported type' };
            const validator = vi.fn(async () => rejected);
            const onDrop = vi.fn();
            const onChoseFiles = vi.fn();
            await render(<Dropzone validator={validator} onDrop={onDrop} onChoseFiles={onChoseFiles} />);
            const dataTransfer = new DataTransfer();

            dataTransfer.items.add(file);
            dropSurface().dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer }));

            await expect.poll(() => onDrop.mock.calls.length).toBe(1);
            expect(validator).toHaveBeenCalledExactlyOnceWith([file]);
            expect(onDrop).toHaveBeenCalledExactlyOnceWith(rejected);
            expect(onChoseFiles).not.toHaveBeenCalled();
        });
    });

    describe('drag events', () => {
        it('forwards drag enter, over and leave events without submitting files', async () => {
            const enter = vi.fn();
            const over = vi.fn();
            const leave = vi.fn();
            const onDrop = vi.fn();
            await render(<Dropzone onDragEnter={enter} onDragOver={over} onDragLeave={leave} onDrop={onDrop} />);
            const target = dropSurface();
            const dataTransfer = new DataTransfer();

            dataTransfer.items.add(new File(['a'], 'a.txt'));
            for (const type of ['dragenter', 'dragover', 'dragleave']) {
                target.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer }));
            }

            expect(enter).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ type: 'dragenter', target }));
            expect(over).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ type: 'dragover', target }));
            expect(leave).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ type: 'dragleave', target }));
            expect(onDrop).not.toHaveBeenCalled();
        });
    });

    it('rejects a drop while disabled before validation or submission', async () => {
        const validator = vi.fn();
        const onDrop = vi.fn();
        await render(<Dropzone disabled validator={validator} onDrop={onDrop} />);
        const dataTransfer = new DataTransfer();
        dataTransfer.items.add(new File(['report'], 'report.txt'));
        const event = new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer });

        dropSurface().dispatchEvent(event);

        expect(validator).not.toHaveBeenCalled();
        expect(onDrop).not.toHaveBeenCalled();
    });
});
