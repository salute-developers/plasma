import React from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import { Image } from 'src/examples/components/Image/Image';

describe('Image', () => {
    it('preserves the accessible description when switching the underlying image element', async () => {
        const src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==';
        const { rerender } = await render(<Image base="img" src={src} alt="User photo" />);

        await expect.element(page.getByRole('img', { name: 'User photo' })).toHaveAttribute('src', src);

        await rerender(<Image base="div" src={src} alt="Team photo" />);

        await expect.element(page.getByRole('img', { name: 'Team photo' })).toHaveAttribute('role', 'img');
        await expect.element(page.getByRole('img', { name: 'User photo' })).not.toBeInTheDocument();
    });
});
