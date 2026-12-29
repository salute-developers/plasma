import React from 'react';
import type { HTMLAttributes } from 'react';

import { animateMessage, MESSAGE_ENTER_MS } from './messageMotion';

type StackProps = HTMLAttributes<HTMLDivElement> & {
    stackRef?: (node: HTMLDivElement | null) => void;
    syncItems?: (node: HTMLDivElement) => void;
};

export class MessageStack extends React.Component<StackProps> {
    private node: HTMLDivElement | null = null;

    private observer?: ResizeObserver;

    private updateOverflow = () => {
        if (!this.node) return;

        // scrollHeight учитывает трансформации входной анимации, а высота элементов — только раскладку.
        const items = Array.from(this.node.children) as HTMLElement[];
        const gap = parseFloat(getComputedStyle(this.node).rowGap) || 0;
        const height = items.reduce((total, item) => total + item.offsetHeight, 0);
        const overflowing = height + Math.max(0, items.length - 1) * gap > this.node.clientHeight + 1;
        this.node.dataset.overflowing = String(overflowing);
        if (this.props.tabIndex === undefined) {
            if (overflowing) this.node.tabIndex = 0;
            else this.node.removeAttribute('tabindex');
        }
    };

    private setNode = (node: HTMLDivElement | null) => {
        this.node = node;
        this.props.stackRef?.(node);
    };

    private readonly animations = new Map<Element, Animation>();

    componentDidMount() {
        if (this.node) this.props.syncItems?.(this.node);
        this.updateOverflow();
        if (this.node && typeof ResizeObserver !== 'undefined') {
            this.observer = new ResizeObserver(this.updateOverflow);
            this.observer.observe(this.node);
        }
    }

    getSnapshotBeforeUpdate() {
        // Запоминаем экранные координаты с учётом текущего сдвига, пока React ещё не изменил раскладку.
        return Array.from(this.node?.children ?? [], (node) => [node, node.getBoundingClientRect().top] as const);
    }

    componentDidUpdate(_previous: StackProps, _state: unknown, positions: ReadonlyArray<readonly [Element, number]>) {
        if (this.node) this.props.syncItems?.(this.node);
        this.updateOverflow();
        this.cancelAnimations();

        const displacements = positions
            .filter(([node]) => node.parentElement === this.node)
            .map(([node, top]) => ({ node, delta: top - node.getBoundingClientRect().top }));

        displacements.forEach(({ node, delta }) => {
            if (!delta) {
                return;
            }

            const animation = animateMessage(node, [{ transform: `translateY(${delta}px)` }, { transform: 'none' }], {
                duration: MESSAGE_ENTER_MS,
                easing: 'ease-out',
            });

            if (animation) {
                this.animations.set(node, animation);
                animation.onfinish = () => this.animations.delete(node);
            }
        });
    }

    componentWillUnmount() {
        this.observer?.disconnect();
        this.cancelAnimations();
    }

    private cancelAnimations() {
        this.animations.forEach((animation) => animation.cancel());
        this.animations.clear();
    }

    render() {
        const { children, stackRef: _stackRef, syncItems: _syncItems, ...props } = this.props;
        return (
            <div {...props} ref={this.setNode}>
                {children}
            </div>
        );
    }
}
