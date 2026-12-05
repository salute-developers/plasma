import React from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { InformationWrapper } from 'src/examples/components/InformationWrapper/InformationWrapper';

describe('InformationWrapper', () => {
    it('associates the external label with its input', async () => {
        await render(
            <InformationWrapper label="Account" labelHtmlFor="account">
                <input id="account" />
            </InformationWrapper>,
        );

        await page.getByText('Account').click();

        await expect.element(page.getByRole('textbox', { name: 'Account' })).toHaveFocus();
    });
});
