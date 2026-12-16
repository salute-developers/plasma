export type OverlayLayer = {
    id: string;
    type: string;
};

export class OverlayManager {
    private layers = new Map<string, OverlayLayer>();

    register(layer: OverlayLayer) {
        this.layers.set(layer.id, layer);
    }

    unregister(id: string) {
        this.layers.delete(id);
    }

    getLayers(): OverlayLayer[] {
        return Array.from(this.layers.values());
    }
}
