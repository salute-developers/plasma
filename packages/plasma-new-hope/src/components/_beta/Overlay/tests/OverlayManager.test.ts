import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { OverlayManager } from '../OverlayManager';
import { acquireModalIsolation } from '../modalIsolation';
import { acquirePageScrollLock, releasePageScrollLock } from '../pageScrollLock';

vi.mock('../pageScrollLock', () => ({
    acquirePageScrollLock: vi.fn(),
    releasePageScrollLock: vi.fn(),
}));

const isolation = { update: vi.fn(), release: vi.fn() };

vi.mock('../modalIsolation', async (importOriginal) => ({
    ...(await importOriginal<typeof import('../modalIsolation')>()),
    acquireModalIsolation: vi.fn(() => isolation),
}));

const createRoot = (name: string) => (({ name } as unknown) as Element);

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

    it('reports the previous top modal after closing and reopening layers', () => {
        const onTopModalChange = vi.fn();
        const manager = new OverlayManager(onTopModalChange);
        const onCloseRequest = vi.fn();

        manager.register({ id: 'a', type: 'modal', modal: true, onCloseRequest });
        manager.register({ id: 'b', type: 'modal', modal: true, onCloseRequest });
        manager.register({ id: 'c', type: 'modal', modal: true, onCloseRequest });
        manager.unregister('b');

        expect(onTopModalChange.mock.calls).toEqual([['a'], ['b'], ['c']]);

        manager.unregister('c');
        manager.register({ id: 'b', type: 'modal', modal: true, onCloseRequest });
        manager.unregister('b');
        manager.unregister('a');

        expect(onTopModalChange.mock.calls).toEqual([['a'], ['b'], ['c'], ['a'], ['b'], ['a'], [undefined]]);
    });

    it('keeps the top modal when nonmodal layers or DOM roots change', () => {
        const onTopModalChange = vi.fn();
        const manager = new OverlayManager(onTopModalChange);
        const onCloseRequest = vi.fn();

        manager.register({ id: 'modal', type: 'modal', modal: true, onCloseRequest });
        manager.register({ id: 'popover', type: 'popover', ownerId: 'modal', onCloseRequest });
        manager.register({ id: 'notification', type: 'notification', closeOnModal: false, onCloseRequest });
        manager.setLayerRoot('modal', createRoot('modal'));
        manager.updateLayer('modal', { closeOnEscape: false });
        manager.unregister('popover');
        manager.unregister('notification');
        manager.register({ id: 'modal', type: 'modal', modal: true, onCloseRequest });

        expect(onTopModalChange).toHaveBeenCalledExactlyOnceWith('modal');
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

    it('gives Escape to the modal chain when a background layer opens later', () => {
        const manager = new OverlayManager();
        const closeModal = vi.fn();
        const closeInner = vi.fn();
        const closeBackground = vi.fn();

        manager.register({ id: 'modal', type: 'modal', modal: true, onCloseRequest: closeModal });
        manager.register({
            id: 'inner',
            type: 'popover',
            ownerId: 'modal',
            onCloseRequest: closeInner,
        });
        manager.register({
            id: 'background',
            type: 'popover',
            closeOnModal: false,
            onCloseRequest: closeBackground,
        });

        pressKey('Escape');

        expect(closeInner).toHaveBeenCalledTimes(1);
        expect(closeInner).toHaveBeenCalledWith('escape');
        expect(closeModal).not.toHaveBeenCalled();
        expect(closeBackground).not.toHaveBeenCalled();

        manager.unregister('inner');
        pressKey('Escape');

        expect(closeModal).toHaveBeenCalledTimes(1);
        expect(closeModal).toHaveBeenCalledWith('escape');
        expect(closeBackground).not.toHaveBeenCalled();
    });

    it('does not pass Escape from a modal to a later background layer', () => {
        const manager = new OverlayManager();
        const closeModal = vi.fn();
        const closeBackground = vi.fn();

        manager.register({ id: 'modal', type: 'modal', modal: true, onCloseRequest: closeModal });
        manager.register({
            id: 'background',
            type: 'tooltip',
            closeOnModal: false,
            onCloseRequest: closeBackground,
        });

        const event = pressKey('Escape');

        expect(closeModal).toHaveBeenCalledWith('escape');
        expect(closeBackground).not.toHaveBeenCalled();
        expect(event.defaultPrevented).toBe(true);
    });

    it('passes Escape over layers without closeOnEscape', () => {
        const manager = new OverlayManager();
        const closePopover = vi.fn();
        const closeToast = vi.fn();

        manager.register({ id: 'popover', type: 'popover', onCloseRequest: closePopover });
        manager.register({ id: 'toast', type: 'toast', closeOnEscape: false, onCloseRequest: closeToast });

        pressKey('Escape');

        expect(closePopover).toHaveBeenCalledWith('escape');
        expect(closeToast).not.toHaveBeenCalled();

        manager.unregister('popover');

        const event = pressKey('Escape');

        expect(closeToast).not.toHaveBeenCalled();
        expect(event.defaultPrevented).toBe(false);
    });

    it('routes Escape by an updated closeOnEscape flag', () => {
        const manager = new OverlayManager();
        const closePopover = vi.fn();
        const closeToast = vi.fn();

        manager.register({ id: 'popover', type: 'popover', onCloseRequest: closePopover });
        manager.register({ id: 'toast', type: 'toast', closeOnEscape: false, onCloseRequest: closeToast });

        pressKey('Escape');

        expect(closePopover).toHaveBeenCalledWith('escape');
        expect(closeToast).not.toHaveBeenCalled();

        closePopover.mockClear();
        manager.updateLayer('toast', { closeOnEscape: true });
        pressKey('Escape');

        expect(closeToast).toHaveBeenCalledWith('escape');
        expect(closePopover).not.toHaveBeenCalled();

        closeToast.mockClear();
        manager.updateLayer('toast', { closeOnEscape: false });
        pressKey('Escape');

        expect(closePopover).toHaveBeenCalledWith('escape');
        expect(closeToast).not.toHaveBeenCalled();
        expect(manager.getLayers().map((layer) => layer.id)).toEqual(['popover', 'toast']);
    });

    it('keeps layers with closeOnModal open when a modal opens', () => {
        const manager = new OverlayManager();
        const closePopover = vi.fn();
        const closeToast = vi.fn();

        manager.register({ id: 'popover', type: 'popover', group: 'popover', onCloseRequest: closePopover });
        manager.register({ id: 'toast', type: 'toast', closeOnModal: false, onCloseRequest: closeToast });
        manager.register({ id: 'modal', type: 'modal', modal: true, onCloseRequest: vi.fn() });

        expect(closePopover).toHaveBeenCalledWith('replace');
        expect(closeToast).not.toHaveBeenCalled();
    });

    it('applies an updated closeOnModal flag when a modal opens', () => {
        const manager = new OverlayManager();
        const closeStay = vi.fn();
        const closeYield = vi.fn();

        manager.register({ id: 'stay', type: 'popover', closeOnModal: false, onCloseRequest: closeStay });
        manager.register({ id: 'yield', type: 'tooltip', onCloseRequest: closeYield });

        manager.updateLayer('stay', { closeOnModal: true });
        manager.updateLayer('yield', { closeOnModal: false });
        manager.register({ id: 'modal', type: 'modal', modal: true, onCloseRequest: vi.fn() });

        expect(closeStay).toHaveBeenCalledWith('replace');
        expect(closeYield).not.toHaveBeenCalled();
        expect(manager.getLayers().map((layer) => layer.id)).toEqual(['stay', 'yield', 'modal']);
    });

    it('ignores Escape already handled by layer content', () => {
        document.addEventListener('keydown', (event) => event.preventDefault());

        const manager = new OverlayManager();
        const onCloseRequest = vi.fn();

        manager.register({ id: 'menu', type: 'popover', onCloseRequest });
        pressKey('Escape');

        expect(onCloseRequest).not.toHaveBeenCalled();
    });

    it('ignores Escape during IME composition', () => {
        const manager = new OverlayManager();
        const onCloseRequest = vi.fn();

        manager.register({ id: 'menu', type: 'popover', onCloseRequest });

        const event = Object.assign(new Event('keydown', { cancelable: true }), { key: 'Escape', isComposing: true });

        document.dispatchEvent(event);

        expect(onCloseRequest).not.toHaveBeenCalled();
        expect(event.defaultPrevented).toBe(false);
    });

    describe('outside press', () => {
        const createNode = (...children: object[]) => {
            const node: { contains: (target: unknown) => boolean } = {
                contains: (target) => target === node || children.includes(target as object),
            };

            return node as Element;
        };

        const press = (target: object) => {
            const event = new Event('click');
            Object.defineProperty(event, 'target', { value: target });
            document.dispatchEvent(event);
        };

        const page = createNode();

        it('closes only the top layer of a nested chain per press', () => {
            const manager = new OverlayManager();
            const closeParent = vi.fn();
            const closeChild = vi.fn();
            const parentRoot = createNode();
            const childRoot = createNode();

            manager.register({
                id: 'parent',
                type: 'popover',
                onCloseRequest: closeParent,
                root: parentRoot,
            });
            manager.register({
                id: 'child',
                type: 'popover',
                ownerId: 'parent',
                onCloseRequest: closeChild,
                root: childRoot,
            });

            press(childRoot);

            expect(closeChild).not.toHaveBeenCalled();

            press(parentRoot);

            expect(closeChild).toHaveBeenCalledWith('outside');
            expect(closeParent).not.toHaveBeenCalled();

            manager.unregister('child');
            press(page);

            expect(closeParent).toHaveBeenCalledWith('outside');
        });

        it('treats a press inside a descendant or the reference as inside', () => {
            const manager = new OverlayManager();
            const closeParent = vi.fn();
            const reference = createNode();
            const childRoot = createNode();

            manager.register({
                id: 'parent',
                type: 'popover',
                onCloseRequest: closeParent,
                root: createNode(),
                reference,
            });
            manager.register({
                id: 'child',
                type: 'tooltip',
                ownerId: 'parent',
                closeOnOutside: false,
                onCloseRequest: vi.fn(),
                root: childRoot,
            });

            press(reference);
            press(childRoot);

            expect(closeParent).not.toHaveBeenCalled();
        });

        it('treats a press on an updated reference as inside', () => {
            const manager = new OverlayManager();
            const close = vi.fn();
            const previousReference = createNode();
            const nextReference = createNode();

            manager.register({
                id: 'popover',
                type: 'popover',
                onCloseRequest: close,
                root: createNode(),
                reference: previousReference,
            });

            manager.setLayerReference('popover', nextReference);

            press(previousReference);

            expect(close).toHaveBeenCalledWith('outside');

            close.mockClear();
            press(nextReference);

            expect(close).not.toHaveBeenCalled();
        });

        it('applies an outside-close change without closing descendants', () => {
            const manager = new OverlayManager();
            const closeParent = vi.fn();
            const closeChild = vi.fn();

            manager.register({ id: 'parent', type: 'popover', onCloseRequest: closeParent, root: createNode() });
            manager.register({
                id: 'child',
                type: 'popover',
                ownerId: 'parent',
                onCloseRequest: closeChild,
                root: createNode(),
            });

            manager.updateLayer('parent', { closeOnOutside: false });
            manager.updateLayer('child', { closeOnOutside: false });

            expect(closeChild).not.toHaveBeenCalled();
            expect(manager.getLayers().map((layer) => layer.id)).toEqual(['parent', 'child']);

            press(page);

            expect(closeParent).not.toHaveBeenCalled();
            expect(closeChild).not.toHaveBeenCalled();

            manager.updateLayer('child', { closeOnOutside: true });
            press(page);

            expect(closeChild).toHaveBeenCalledWith('outside');
            expect(closeParent).not.toHaveBeenCalled();
        });

        it('skips layers without outside close', () => {
            const manager = new OverlayManager();
            const closePopover = vi.fn();
            const closeTooltip = vi.fn();

            manager.register({ id: 'popover', type: 'popover', onCloseRequest: closePopover });
            manager.register({ id: 'tooltip', type: 'tooltip', closeOnOutside: false, onCloseRequest: closeTooltip });

            expect(manager.hasOutsideLayerAbove('popover')).toBe(false);

            press(page);

            expect(closePopover).toHaveBeenCalledWith('outside');
            expect(closeTooltip).not.toHaveBeenCalled();
        });

        it('reports an outside-closable layer above a modal', () => {
            const manager = new OverlayManager();

            manager.register({
                id: 'modal',
                type: 'modal',
                modal: true,
                closeOnOutside: false,
                onCloseRequest: vi.fn(),
            });

            expect(manager.hasOutsideLayerAbove('modal')).toBe(false);

            manager.register({ id: 'popover', type: 'popover', ownerId: 'modal', onCloseRequest: vi.fn() });

            expect(manager.hasOutsideLayerAbove('modal')).toBe(true);
        });

        it('ignores a later background layer when routing outside press over a modal', () => {
            const manager = new OverlayManager();
            const closeModal = vi.fn();
            const closePopover = vi.fn();

            manager.register({
                id: 'modal',
                type: 'modal',
                modal: true,
                closeOnOutside: false,
                onCloseRequest: closeModal,
            });
            manager.register({ id: 'popover', type: 'popover', onCloseRequest: closePopover });

            expect(manager.hasOutsideLayerAbove('modal')).toBe(false);

            press(page);

            expect(closePopover).not.toHaveBeenCalled();
            expect(closeModal).not.toHaveBeenCalled();
        });

        it('closes an inner popover before a modal even if a background popover opened later', () => {
            const manager = new OverlayManager();
            const closeModal = vi.fn();
            const closeInner = vi.fn();
            const closeBackground = vi.fn();

            manager.register({
                id: 'modal',
                type: 'modal',
                modal: true,
                closeOnOutside: false,
                onCloseRequest: closeModal,
            });
            manager.register({
                id: 'inner',
                type: 'popover',
                ownerId: 'modal',
                onCloseRequest: closeInner,
            });
            manager.register({ id: 'background', type: 'popover', onCloseRequest: closeBackground });

            expect(manager.hasOutsideLayerAbove('modal')).toBe(true);

            press(page);

            expect(closeInner).toHaveBeenCalledWith('outside');
            expect(closeBackground).not.toHaveBeenCalled();
            expect(closeModal).not.toHaveBeenCalled();
        });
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
