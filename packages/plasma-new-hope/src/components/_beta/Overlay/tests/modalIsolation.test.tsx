import { afterEach, describe, expect, it } from 'vitest';

import { acquireModalIsolation } from '../modalIsolation';

const append = (parent: HTMLElement, attributes: Record<string, string> = {}) => {
    const element = document.createElement('div');

    Object.entries(attributes).forEach(([name, value]) => element.setAttribute(name, value));
    parent.appendChild(element);

    return element;
};

describe('modalIsolation', () => {
    const created: HTMLElement[] = [];

    const setup = () => {
        const app = append(document.body);
        const host = append(document.body);
        const parentModal = append(host);
        const popover = append(host);
        const childModal = append(host);
        const live = append(document.body, { 'aria-live': 'polite' });
        const alert = append(document.body, { role: 'alert' });

        created.push(app, host, live, alert);

        return { app, host, parentModal, popover, childModal, live, alert };
    };

    afterEach(() => {
        created.splice(0).forEach((element) => element.remove());
    });

    it('marks branches outside the allowed zone as inert, keeping ancestors and live regions', () => {
        const { app, host, parentModal, popover, childModal, live, alert } = setup();

        const isolation = acquireModalIsolation(() => [parentModal, popover]);

        expect(app.inert).toBe(true);
        expect(childModal.inert).toBe(true);
        expect(host.inert).toBe(false);
        expect(parentModal.inert).toBe(false);
        expect(popover.inert).toBe(false);
        expect(live.inert).toBe(false);
        expect(alert.inert).toBe(false);

        isolation.release();

        expect(app.inert).toBe(false);
        expect(childModal.inert).toBe(false);
    });

    it('marks an application root with aria-live off as inert', () => {
        const { app, host, parentModal } = setup();
        const assertive = append(document.body, { 'aria-live': 'assertive' });

        created.push(assertive);
        app.setAttribute('aria-live', 'off');

        const isolation = acquireModalIsolation(() => [parentModal]);

        expect(app.inert).toBe(true);
        expect(host.inert).toBe(false);
        expect(parentModal.inert).toBe(false);
        expect(assertive.inert).toBe(false);

        isolation.release();
    });

    it('applies only the latest isolation and restores the previous one on release', () => {
        const { app, parentModal, childModal } = setup();

        const parent = acquireModalIsolation(() => [parentModal]);
        const child = acquireModalIsolation(() => [childModal]);

        expect(parentModal.inert).toBe(true);
        expect(childModal.inert).toBe(false);
        expect(app.inert).toBe(true);

        child.release();

        expect(parentModal.inert).toBe(false);
        expect(childModal.inert).toBe(true);

        parent.release();

        expect(app.inert).toBe(false);
        expect(childModal.inert).toBe(false);
    });

    it('recomputes the zone on update and keeps inert set by the application', () => {
        const { app, parentModal, popover } = setup();
        const allowed: Element[] = [parentModal];

        app.inert = true;

        const isolation = acquireModalIsolation(() => allowed);

        expect(popover.inert).toBe(true);

        allowed.push(popover);
        isolation.update();

        expect(popover.inert).toBe(false);

        isolation.release();

        expect(app.inert).toBe(true);
    });

    it('does nothing while no allowed element is in the document', () => {
        const { app } = setup();

        const isolation = acquireModalIsolation(() => []);

        expect(app.inert).toBe(false);

        isolation.release();
    });
});
