import React, { useState } from 'react';
import { beforeEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { cdp, page, server, userEvent } from 'vitest/browser';
import type { CDPSession } from '@vitest/browser-playwright';
import { Mask } from 'src/examples/components/_beta/Mask/Mask';
import type { MaskProps } from 'src/examples/components/_beta/Mask/Mask';

const nbsp = (text: string) => text.replace(/ /g, '\u00a0');
const field = () => page.getByRole('textbox', { name: 'Clipboard mask' });
const native = () => field().element() as HTMLInputElement;
const shortcut = (key: string) => {
    const modifier = server.platform === 'darwin' ? 'Meta' : 'Control';
    return userEvent.keyboard(`{${modifier}>}${key}{/${modifier}}`);
};
const ControlledMask = ({ defaultValue = '', ...props }: MaskProps) => {
    const [value, setValue] = useState(defaultValue);
    return (
        <Mask
            aria-label="Clipboard mask"
            mask="00 00-00"
            {...props}
            value={value}
            onValueChange={(next) => setValue(next.value)}
        />
    );
};

// CDP grants permissions in the isolated test context, not in the user's browser.
describe.skipIf(server.browser !== 'chromium')('Mask native clipboard shortcuts', () => {
    beforeEach(async () => {
        const protocol: CDPSession = cdp();
        const { targetInfo } = await protocol.send('Target.getTargetInfo');
        await protocol.send('Browser.grantPermissions', {
            origin: window.location.origin,
            browserContextId: targetInfo.browserContextId,
            permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'],
        });
    });

    it('copies a phone number and pastes it back without losing a leading seven', async () => {
        await render(<ControlledMask mask="+7 (000) 000-00-00" defaultValue="7123456789" />);
        await field().click();
        await shortcut('a');
        await shortcut('c');
        expect(await navigator.clipboard.readText()).toBe('7123456789');
        await userEvent.keyboard('{Backspace}');
        await expect.element(field()).toHaveValue(nbsp('+7 (___) ___-__-__'));
        await shortcut('v');
        await expect.element(field()).toHaveValue(nbsp('+7 (712) 345-67-89'));
    });

    it.each(['+74955000000', '+7 (495) 500-00-00', '74955000000'])(
        'pastes %s from the native clipboard',
        async (text) => {
            await render(<ControlledMask mask="+7 (000) 000-00-00" />);
            await field().click();
            await navigator.clipboard.writeText(text);
            await shortcut('v');
            await expect.element(field()).toHaveValue(nbsp('+7 (495) 500-00-00'));
        },
    );

    it('preserves clipboard contents on copy with no selection', async () => {
        await render(<ControlledMask defaultValue="123456" />);
        await field().click();
        await navigator.clipboard.writeText('Existing clipboard');
        await shortcut('c');
        expect(await navigator.clipboard.readText()).toBe('Existing clipboard');
    });

    it('cuts the selected values and restores the range on undo', async () => {
        await render(<ControlledMask defaultValue="123456" />);
        await field().click();
        native().setSelectionRange(1, 4);
        await shortcut('x');
        expect(await navigator.clipboard.readText()).toBe('23');
        await expect.element(field()).toHaveValue(nbsp('14 56-__'));
        await shortcut('z');
        await expect.element(field()).toHaveValue(nbsp('12 34-56'));
        expect(native().selectionStart).toBe(1);
        expect(native().selectionEnd).toBe(4);
    });
});
