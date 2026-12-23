import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { Panel, PanelHeader } from 'src/examples/components/Panel/Panel';

describe('Panel', () => {
    it('calls the header action without requesting closure on Save', async () => {
        const onClose = vi.fn();
        const onSave = vi.fn();
        await render(
            <Panel>
                <PanelHeader
                    onClose={onClose}
                    actions={
                        <button type="button" onClick={onSave}>
                            Save
                        </button>
                    }
                >
                    Settings
                </PanelHeader>
            </Panel>,
        );

        await page.getByRole('button', { name: 'Save' }).click();

        expect(onSave).toHaveBeenCalledTimes(1);
        expect(onClose).not.toHaveBeenCalled();
    });

    it('requests closure without calling the header action on close', async () => {
        const onClose = vi.fn();
        const onSave = vi.fn();
        await render(
            <Panel>
                <PanelHeader
                    onClose={onClose}
                    actions={
                        <button type="button" onClick={onSave}>
                            Save
                        </button>
                    }
                >
                    Settings
                </PanelHeader>
            </Panel>,
        );

        await page.getByRole('button', { name: '', exact: true }).click();

        expect(onClose).toHaveBeenCalledTimes(1);
        expect(onSave).not.toHaveBeenCalled();
    });
});
