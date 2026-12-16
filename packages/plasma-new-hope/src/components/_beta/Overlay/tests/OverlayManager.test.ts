import { describe, expect, it, vi } from 'vitest';

import { OverlayManager } from '../OverlayManager';

describe('OverlayManager', () => {
    it('registers, replaces and unregisters layers', () => {
        const manager = new OverlayManager();
        const onCloseRequest = vi.fn();

        manager.register({ id: 'a', type: 'popover', group: 'popover', onCloseRequest });
        manager.register({ id: 'a', type: 'popover', group: 'popover', onCloseRequest });

        expect(manager.getLayers().map(({ id }) => id)).toEqual(['a']);
        expect(onCloseRequest).not.toHaveBeenCalled();

        manager.unregister('a');

        expect(manager.getLayers()).toEqual([]);
    });

    it('requests closing of other layers in the same group', () => {
        const manager = new OverlayManager();
        const closeFirst = vi.fn();
        const closeTooltip = vi.fn();

        manager.register({ id: 'first', type: 'popover', group: 'popover', onCloseRequest: closeFirst });
        manager.register({ id: 'tooltip', type: 'tooltip', group: 'tooltip', onCloseRequest: closeTooltip });
        manager.register({ id: 'second', type: 'popover', group: 'popover', onCloseRequest: vi.fn() });

        expect(closeFirst).toHaveBeenCalledTimes(1);
        expect(closeTooltip).not.toHaveBeenCalled();
    });

    it('does not replace layers without a group', () => {
        const manager = new OverlayManager();
        const closeParent = vi.fn();

        manager.register({ id: 'parent', type: 'modal', onCloseRequest: closeParent });
        manager.register({ id: 'child', type: 'modal', onCloseRequest: vi.fn() });

        expect(closeParent).not.toHaveBeenCalled();
        expect(manager.getLayers().map(({ id }) => id)).toEqual(['parent', 'child']);
    });
});
