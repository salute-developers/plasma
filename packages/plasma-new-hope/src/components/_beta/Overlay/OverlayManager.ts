export type OverlayLayer = {
    id: string;
    type: string;
    onCloseRequest: () => void;
    /**
     * Группа замещения. Если задана, открытие слоя закрывает остальные слои этой группы.
     * Слои без группы, например Modal, не участвуют в замене.
     */
    group?: string;
};

export class OverlayManager {
    private layers = new Map<string, OverlayLayer>();

    register(layer: OverlayLayer) {
        // Закрываем остальные слои этой группы
        if (layer.group) {
            this.layers.forEach((current) => {
                if (current.id !== layer.id && current.group === layer.group) {
                    current.onCloseRequest();
                }
            });
        }

        this.layers.set(layer.id, layer);
    }

    unregister(id: string) {
        this.layers.delete(id);
    }

    getLayers(): OverlayLayer[] {
        return Array.from(this.layers.values());
    }
}
