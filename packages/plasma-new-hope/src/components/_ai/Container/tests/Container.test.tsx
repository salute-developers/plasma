import React from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { Container } from 'src/examples/components/_ai/Container/Container';

describe('Container', () => {
    it('exposes rendered content through contentRef', async () => {
        const contentRef = React.createRef<HTMLDivElement>();
        await render(<Container contentRef={contentRef} content="Messages" footerCaption="Terms" />);

        expect(contentRef.current?.textContent).toBe('Messages');
    });

    it('shows footerCaption only after a footer is supplied', async () => {
        const { rerender } = await render(<Container content="Messages" footerCaption="Terms" />);

        await expect.element(page.getByText('Terms')).not.toBeInTheDocument();

        await rerender(<Container content="Messages" footer="Composer" footerCaption="Terms" />);

        await expect.element(page.getByText('Terms')).toBeVisible();
    });
});
