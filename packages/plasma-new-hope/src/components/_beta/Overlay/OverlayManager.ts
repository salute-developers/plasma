/**
 * Описание открытого слоя в области одного OverlayProvider.
 * Сам менеджер не рендерит UI и не управляет порталом — только координация.
 */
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

/**
 * Координирует открытые overlay-слои внутри одного OverlayProvider (Managed-режим).
 * Внутренний механизм: публичная точка подключения — OverlayProvider (ADR 0000).
 *
 * Зачем нужен:
 * - единая точка учёта активных слоёв Popover, Tooltip, Modal и т.п.;
 * - правила поведения группы и цепочки владельцев,
 *   которые нельзя выразить локально в каждом компоненте.
 *
 * Что делает сейчас:
 * - регистрирует и снимает слои;
 * - при `register` с `group` просит закрыть остальные слои этой группы через `onCloseRequest`;
 * - отдаёт список активных слоёв через `getLayers`.
 *
 * Порядок наложения в Managed задаётся DOM в общем хосте провайдера.
 *
 * Планируется по ADR:
 * - расширенный реестр: ownerId, режим, назначение, фаза (`opening` / `open` / `closing`),
 *   DOM-границы, цели фокуса и прокрутки, поддерживаемые способы закрытия;
 * - жизненный цикл с удержанием слоя в стеке до конца exit-анимации;
 * - маршрутизация Escape и клика снаружи одному слою активной цепочки;
 * - запрос закрытия с причиной и возможность принять / отклонить / отложить;
 * - порядок и пересечения по контексту владения (не независимые z-index);
 * - учёт scroll lock по области (счётчик держателей);
 * - координация модального контекста: доступная область, изоляция фона.
 */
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
