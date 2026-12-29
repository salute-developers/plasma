export const moveMessageNode = (parent: Element, node: Element, before: Element | null = null) => {
    if (node.parentElement === parent && node.nextElementSibling === before) return;

    // moveBefore сохраняет фокус и внутреннее состояние DOM при перемещении.
    const container = parent as Element & { moveBefore?: (node: Element, before: Element | null) => void };
    if (container.moveBefore && parent.isConnected && node.isConnected) {
        container.moveBefore(node, before);
        return;
    }

    const active = parent.ownerDocument.activeElement;
    parent.insertBefore(node, before);
    if (active instanceof HTMLElement && node.contains(active) && active !== parent.ownerDocument.activeElement) {
        active.focus({ preventScroll: true });
    }
};
