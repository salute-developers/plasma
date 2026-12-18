import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { OverlayManager } from '../OverlayManager';
import { acquireModalIsolation } from '../modalIsolation';
import { acquirePageScrollLock, releasePageScrollLock } from '../pageScrollLock';

vi.mock('../pageScrollLock', () => ({
    acquirePageScrollLock: vi.fn(),
    releasePageScrollLock: vi.fn(),
}));

const isolation = { update: vi.fn(), release: vi.fn() };

vi.mock('../modalIsolation', () => ({
    acquireModalIsolation: vi.fn(() => isolation),
}));

const createRoot = (name: string) => (({ name } as unknown) as HTMLElement);

const pressKey = (key: string) => {
    const event = Object.assign(new Event('keydown', { cancelable: true }), { key, isComposing: false });

    document.dispatchEvent(event);

    return event;
};

describe('OverlayManager', () => {
    beforeEach(() => {
        vi.stubGlobal('document', new EventTarget());
    });

    afterEach(() => {
        vi.unstubAllGlobals();
        vi.clearAllMocks();
    });

    it('locks page scroll once for several holders and releases after the last', () => {
        const manager = new OverlayManager();

        manager.acquireScrollLock('first');
        manager.acquireScrollLock('second');
        manager.acquireScrollLock('second');

        expect(acquirePageScrollLock).toHaveBeenCalledTimes(1);

        manager.releaseScrollLock('first');

        expect(releasePageScrollLock).not.toHaveBeenCalled();

        manager.releaseScrollLock('second');
        manager.releaseScrollLock('second');

        expect(releasePageScrollLock).toHaveBeenCalledTimes(1);
    });

    it('isolates background outside the top modal', () => {
        const manager = new OverlayManager();
        const onCloseRequest = vi.fn();
        const parentRoot = createRoot('parent');
        const childRoot = createRoot('child');

        manager.register({ id: 'tooltip', type: 'tooltip', onCloseRequest });

        expect(acquireModalIsolation).not.toHaveBeenCalled();

        manager.register({ id: 'parent', type: 'modal', modal: true, onCloseRequest });

        expect(acquireModalIsolation).toHaveBeenCalledTimes(1);

        const getAllowedElements = vi.mocked(acquireModalIsolation).mock.calls[0][0];

        // Корень ещё не смонтирован: изолировать нечего
        expect(getAllowedElements()).toEqual([]);

        manager.setLayerRoot('parent', parentRoot);

        expect(getAllowedElements()).toEqual([parentRoot]);
        expect(isolation.update).toHaveBeenCalled();

        manager.register({
            id: 'child',
            type: 'modal',
            modal: true,
            ownerId: 'parent',
            onCloseRequest,
            root: childRoot,
        });

        expect(getAllowedElements()).toEqual([childRoot]);

        manager.unregister('child');

        expect(getAllowedElements()).toEqual([parentRoot]);
        expect(isolation.update).toHaveBeenCalled();
        expect(isolation.release).not.toHaveBeenCalled();

        manager.unregister('parent');

        expect(isolation.release).toHaveBeenCalledTimes(1);
        expect(acquireModalIsolation).toHaveBeenCalledTimes(1);
    });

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
        expect(closeFirst).toHaveBeenCalledWith('replace');
        expect(closeTooltip).not.toHaveBeenCalled();
    });

    it('keeps an owner open when a nested layer of the same group registers', () => {
        const manager = new OverlayManager();
        const closeParent = vi.fn();
        const closeChild = vi.fn();

        manager.register({ id: 'parent', type: 'popover', group: 'popover', onCloseRequest: closeParent });
        manager.register({
            id: 'child',
            type: 'popover',
            group: 'popover',
            ownerId: 'parent',
            onCloseRequest: closeChild,
        });

        expect(closeParent).not.toHaveBeenCalled();
        expect(manager.getLayers().map(({ id }) => id)).toEqual(['parent', 'child']);
    });

    it('closes a replaced peer together with its descendants', () => {
        const manager = new OverlayManager();
        const closeParent = vi.fn();
        const closeChild = vi.fn();
        const closeOther = vi.fn();

        manager.register({ id: 'parent', type: 'popover', group: 'popover', onCloseRequest: closeParent });
        manager.register({
            id: 'child',
            type: 'popover',
            group: 'popover',
            ownerId: 'parent',
            onCloseRequest: closeChild,
        });
        manager.register({ id: 'other', type: 'popover', group: 'popover', onCloseRequest: closeOther });

        expect(closeParent).toHaveBeenCalledTimes(1);
        expect(closeParent).toHaveBeenCalledWith('replace');
        expect(closeChild).toHaveBeenCalledTimes(1);
        expect(closeChild).toHaveBeenCalledWith('replace');
        expect(closeOther).not.toHaveBeenCalled();
    });

    it('requests closing of descendants when the owner unregisters', () => {
        const manager = new OverlayManager();
        const closeChild = vi.fn();
        const closeGrandchild = vi.fn();

        manager.register({ id: 'parent', type: 'popover', group: 'popover', onCloseRequest: vi.fn() });
        manager.register({
            id: 'child',
            type: 'popover',
            group: 'popover',
            ownerId: 'parent',
            onCloseRequest: closeChild,
        });
        manager.register({
            id: 'grandchild',
            type: 'popover',
            group: 'popover',
            ownerId: 'child',
            onCloseRequest: closeGrandchild,
        });

        manager.unregister('parent');

        expect(closeChild).toHaveBeenCalledTimes(1);
        expect(closeChild).toHaveBeenCalledWith('owner-unmount');
        expect(closeGrandchild).toHaveBeenCalledTimes(1);
        expect(closeGrandchild).toHaveBeenCalledWith('owner-unmount');
        expect(manager.getLayers().map(({ id }) => id)).toEqual(['child', 'grandchild']);
    });

    it('closes background non-modal layers when a modal opens', () => {
        const manager = new OverlayManager();
        const closePopover = vi.fn();
        const closeTooltip = vi.fn();
        const closeNested = vi.fn();

        manager.register({ id: 'popover', type: 'popover', group: 'popover', onCloseRequest: closePopover });
        manager.register({
            id: 'nested',
            type: 'popover',
            group: 'popover',
            ownerId: 'popover',
            onCloseRequest: closeNested,
        });
        manager.register({ id: 'tooltip', type: 'tooltip', group: 'tooltip', onCloseRequest: closeTooltip });
        manager.register({ id: 'modal', type: 'modal', modal: true, onCloseRequest: vi.fn() });

        expect(closePopover).toHaveBeenCalledWith('replace');
        expect(closeNested).toHaveBeenCalledWith('replace');
        expect(closeTooltip).toHaveBeenCalledWith('replace');
    });

    it('keeps a modal ancestor and closes only its background layers', () => {
        const manager = new OverlayManager();
        const closeParent = vi.fn();
        const closePopover = vi.fn();

        manager.register({ id: 'parent', type: 'modal', modal: true, onCloseRequest: closeParent });
        manager.register({
            id: 'popover',
            type: 'popover',
            group: 'popover',
            ownerId: 'parent',
            onCloseRequest: closePopover,
        });
        manager.register({
            id: 'child',
            type: 'modal',
            modal: true,
            ownerId: 'parent',
            onCloseRequest: vi.fn(),
        });

        expect(closeParent).not.toHaveBeenCalled();
        expect(closePopover).toHaveBeenCalledWith('replace');
    });

    it('does not close a popover that owns the opening modal', () => {
        const manager = new OverlayManager();
        const closePopover = vi.fn();

        manager.register({ id: 'popover', type: 'popover', group: 'popover', onCloseRequest: closePopover });
        manager.register({
            id: 'modal',
            type: 'modal',
            modal: true,
            ownerId: 'popover',
            onCloseRequest: vi.fn(),
        });

        expect(closePopover).not.toHaveBeenCalled();
    });

    it('does not replace layers without a group', () => {
        const manager = new OverlayManager();
        const closeParent = vi.fn();

        manager.register({ id: 'parent', type: 'modal', onCloseRequest: closeParent });
        manager.register({ id: 'child', type: 'modal', onCloseRequest: vi.fn() });

        expect(closeParent).not.toHaveBeenCalled();
        expect(manager.getLayers().map(({ id }) => id)).toEqual(['parent', 'child']);
    });

    it('closes only the last opened layer on Escape', () => {
        const manager = new OverlayManager();
        const closePopover = vi.fn();
        const closeTooltip = vi.fn();

        manager.register({ id: 'popover', type: 'popover', group: 'popover', onCloseRequest: closePopover });
        manager.register({ id: 'tooltip', type: 'tooltip', group: 'tooltip', onCloseRequest: closeTooltip });

        const event = pressKey('Escape');

        expect(closeTooltip).toHaveBeenCalledTimes(1);
        expect(closeTooltip).toHaveBeenCalledWith('escape');
        expect(closePopover).not.toHaveBeenCalled();
        expect(event.defaultPrevented).toBe(true);

        pressKey('Enter');

        expect(closeTooltip).toHaveBeenCalledTimes(1);
    });

    it('ignores Escape already handled by layer content', () => {
        document.addEventListener('keydown', (event) => event.preventDefault());

        const manager = new OverlayManager();
        const onCloseRequest = vi.fn();

        manager.register({ id: 'menu', type: 'popover', onCloseRequest });
        pressKey('Escape');

        expect(onCloseRequest).not.toHaveBeenCalled();
    });

    it('stops listening after the last layer is unregistered', () => {
        const manager = new OverlayManager();
        const onCloseRequest = vi.fn();

        manager.register({ id: 'popover', type: 'popover', onCloseRequest });
        manager.unregister('popover');

        const event = pressKey('Escape');

        expect(onCloseRequest).not.toHaveBeenCalled();
        expect(event.defaultPrevented).toBe(false);
    });
});
