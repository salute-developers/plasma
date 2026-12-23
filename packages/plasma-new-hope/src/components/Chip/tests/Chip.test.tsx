import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { Chip } from 'src/examples/components/Chip/Chip';

import { StyledContentClear } from '../Chip.styles';

describe('Chip', () => {
    it('calls the chip action only while editable', async () => {
        const onClick = vi.fn();
        const { rerender } = await render(<Chip text="Work" onClick={onClick} />);
        const chip = page.getByRole('button', { name: 'Work' });

        await chip.click();

        await rerender(<Chip text="Work" readOnly onClick={onClick} />);

        await chip.click({ force: true });

        expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('routes a click on the clear icon to the close handlers without triggering the chip action', async () => {
        const onClear = vi.fn();
        const onClickClose = vi.fn();
        const onClick = vi.fn();
        await render(<Chip text="Work" hasClear onClear={onClear} onClickClose={onClickClose} onClick={onClick} />);
        const clear = page
            .getByRole('button', { name: 'Work' })
            .element()
            .querySelector<HTMLElement>(String(StyledContentClear))!;

        await userEvent.click(clear);

        expect(onClickClose).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ type: 'click' }));
        expect(onClear).toHaveBeenCalledExactlyOnceWith();
        expect(onClick).not.toHaveBeenCalled();
    });
});
