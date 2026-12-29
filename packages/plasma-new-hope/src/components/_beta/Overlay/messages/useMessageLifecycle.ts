import { useEffect, useRef, useState } from 'react';
import type { HTMLAttributes } from 'react';

import { useIsomorphicLayoutEffect } from '../../../../hooks/useIsomorphicLayoutEffect';
import { useOverlayContext } from '../OverlayContext';

import { animateMessage, MESSAGE_ENTER_MS, MESSAGE_EXIT_MS } from './messageMotion';
import { useMessageTimer } from './useMessageTimer';

type Events = Pick<HTMLAttributes<HTMLDivElement>, 'onMouseEnter' | 'onMouseLeave' | 'onFocus' | 'onBlur'>;
type Options = {
    closing: boolean;
    position: string;
    revision: number;
    duration?: number;
    paused?: boolean;
    slideOnExit?: boolean;
    onClose: () => void;
    onExited: () => void;
    events: Events;
};

const FOCUS_TARGETS =
    'button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

export const useMessageLifecycle = ({
    closing,
    position,
    revision,
    duration,
    paused,
    slideOnExit,
    onClose,
    onExited,
    events,
}: Options) => {
    const node = useRef<HTMLDivElement>(null);
    const previousFocus = useRef<HTMLElement | null>(null);
    const lastFocused = useRef<Element | null>(null);
    const startedEntrance = useRef(false);
    const latest = useRef({ slideOnExit, onExited });
    latest.current = { slideOnExit, onExited };
    const { manager } = useOverlayContext() ?? {};
    const [announcementReady, setAnnouncementReady] = useState(false);
    const [entered, setEntered] = useState(false);
    const [hovered, setHovered] = useState(false);
    const [focused, setFocused] = useState(false);
    const displacement = position.startsWith('top') ? -8 : 8;

    useMessageTimer({
        opened: announcementReady && entered && !closing,
        duration,
        revision,
        paused: hovered || focused || Boolean(paused),
        onClose,
    });

    // Live region должен существовать до появления текста.
    useEffect(() => setAnnouncementReady(true), []);

    useIsomorphicLayoutEffect(() => {
        const element = node.current;
        const active = element?.ownerDocument.activeElement;
        const inside = Boolean(element?.contains(active ?? null));
        setFocused(inside);
        if (inside && active) lastFocused.current = active;
    });

    useIsomorphicLayoutEffect(() => {
        const element = node.current;
        if (!element || closing) return undefined;

        return () => {
            const { ownerDocument } = element;
            const from = previousFocus.current;
            const focusedElement = lastFocused.current;
            if (!focusedElement) return;

            queueMicrotask(() => {
                const active = ownerDocument.activeElement;
                if (active !== focusedElement && active !== ownerDocument.body) return;

                const managedModal = manager
                    ?.getLayers()
                    .filter((layer) => layer.modal)
                    .pop()?.root;
                const dialog =
                    managedModal ??
                    Array.from(ownerDocument.querySelectorAll<HTMLElement>('[role="dialog"][aria-modal="true"]')).find(
                        (candidate) => !candidate.closest('[inert]'),
                    );
                const scope = dialog ?? ownerDocument.body;
                const candidates = [from, ...scope.querySelectorAll<HTMLElement>(FOCUS_TARGETS), dialog];
                candidates.some((candidate) => {
                    if (
                        !(candidate instanceof HTMLElement) ||
                        !candidate.isConnected ||
                        !scope.contains(candidate) ||
                        element.contains(candidate) ||
                        candidate.closest('[inert],[data-closing="true"]')
                    ) {
                        return false;
                    }
                    candidate.focus({ preventScroll: true });
                    return ownerDocument.activeElement === candidate;
                });
            });
        };
    }, [closing, manager]);

    useIsomorphicLayoutEffect(() => {
        const element = node.current;
        if (!element || closing) return undefined;

        startedEntrance.current = true;
        const animation = animateMessage(
            element,
            [
                { opacity: 0, transform: `translateY(${displacement}px)` },
                { opacity: 1, transform: 'none' },
            ],
            { duration: MESSAGE_ENTER_MS, easing: 'ease-out' },
        );

        if (animation) {
            animation.onfinish = () => setEntered(true);
            return () => animation.cancel();
        }
        setEntered(true);
        return undefined;
    }, [displacement]);

    useIsomorphicLayoutEffect(() => {
        const element = node.current;
        if (!closing || !element) return undefined;

        const { onExited: finish, slideOnExit: slide } = latest.current;
        if (!startedEntrance.current) {
            finish();
            return undefined;
        }

        const { opacity, transform } = getComputedStyle(element);
        const animation = animateMessage(
            element,
            [
                { opacity, transform },
                { opacity: 0, transform: slide ? `translateY(${displacement}px)` : transform },
            ],
            { duration: MESSAGE_EXIT_MS, easing: 'ease-in', fill: 'forwards' },
        );
        if (animation) {
            animation.onfinish = finish;
            return () => animation.cancel();
        }
        finish();
        return undefined;
    }, [closing, displacement, revision]);

    const handlers: Events = {
        onMouseEnter: (event) => {
            setHovered(true);
            events.onMouseEnter?.(event);
        },
        onMouseLeave: (event) => {
            setHovered(false);
            events.onMouseLeave?.(event);
        },
        onFocus: (event) => {
            const from = event.relatedTarget;
            if (from instanceof HTMLElement && !event.currentTarget.contains(from)) previousFocus.current = from;
            lastFocused.current = event.target;
            setFocused(true);
            events.onFocus?.(event);
        },
        onBlur: (event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) {
                setFocused(false);
                if (event.relatedTarget) {
                    previousFocus.current = null;
                    lastFocused.current = null;
                }
            }
            events.onBlur?.(event);
        },
    };

    return { node, announcementReady, handlers };
};
