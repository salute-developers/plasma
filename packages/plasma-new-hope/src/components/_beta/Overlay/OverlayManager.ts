import { acquireModalIsolation, isInsideNotification } from './modalIsolation';
import type { ModalIsolation } from './modalIsolation';
import { acquirePageScrollLock, releasePageScrollLock } from './pageScrollLock';

/**
 * Причина запроса закрытия слоя.
 */
export type OverlayCloseReason = 'escape' | 'outside' | 'action' | 'replace' | 'owner-unmount';

/**
 * Обработчик запроса закрытия на стороне продукта.
 * Вернуть `false`, чтобы не закрывать слой (для escape / outside / action).
 * Менеджер возврат не читает: закрытие — побочный эффект колбэка слоя.
 */
export type OverlayCloseRequestHandler = (reason: OverlayCloseReason) => boolean | void;

/**
 * Описание открытого слоя в области одного OverlayProvider.
 * Сам менеджер не рендерит UI и не управляет порталом — только координация.
 */
export type OverlayLayer = {
    id: string;
    type: string;
    onCloseRequest: (reason: OverlayCloseReason) => void;
    /**
     * Группа замещения. Если задана, открытие слоя закрывает остальные слои этой группы,
     * кроме предков нового слоя (вложенная цепочка сохраняется).
     * Слои без группы, например Modal, не участвуют в замене.
     */
    group?: string;
    /**
     * Владелец в цепочке слоёв. Задаётся, если слой открыт внутри другого overlay
     * (например Popover внутри Popover).
     */
    ownerId?: string;
    /**
     * Модальный слой: пока он верхний среди модальных, всё вне его зоны недоступно (`inert`).
     */
    modal?: boolean;
    /**
     * DOM-зона слоя: клик внутри неё не считается кликом снаружи.
     * Для модального слоя это узел его портала: всё вне него получает `inert`.
     */
    root?: Element | null;
    /**
     * Источник слоя (target): клик по нему не считается кликом снаружи.
     */
    reference?: Element | null;
    /**
     * Закрывать ли слой по клику снаружи.
     * @default true
     */
    closeOnOutside?: boolean;
    /**
     * Получает ли слой необработанный Escape. Слой без Escape не перехватывает его у слоёв ниже.
     * @default true
     */
    closeOnEscape?: boolean;
    /**
     * Закрывать ли немодальный слой при открытии модального.
     * @default true
     */
    closeOnModal?: boolean;
};

/**
 * Координирует открытые overlay-слои внутри одного OverlayProvider (Managed-режим).
 * Внутренний механизм: публичная точка подключения — OverlayProvider.
 *
 * Зачем нужен:
 * - единая точка учёта активных слоёв Popover, Tooltip, Modal и т.п.;
 * - правила поведения группы и цепочки владельцев,
 *   которые нельзя выразить локально в каждом компоненте.
 *
 * Что делает сейчас:
 * - регистрирует и снимает слои;
 * - при `register` с `group` просит закрыть остальные слои этой группы через `onCloseRequest('replace')`,
 *   не закрывая предков нового слоя и закрывая потомков замещаемых;
 * - при открытии модального слоя просит закрыть временные немодальные слои фона
 *   (Popover, Tooltip) и их потомков; предков модалки и слои с `closeOnModal: false` не закрывает;
 * - при снятии владельца просит закрыть его потомков с причиной `owner-unmount`;
 * - отдаёт список активных слоёв через `getLayers`;
 * - сообщает провайдеру о смене верхней модалки, чтобы затемнение оставалось только у неё;
 * - необработанный Escape запрашивает закрытие одного слоя с `closeOnEscape` и причиной `escape`:
 *   при открытой модалке — верхнего слоя её цепочки, иначе последнего открытого слоя;
 * - клик снаружи запрашивает закрытие только верхнего слоя с `closeOnOutside` с причиной `outside`:
 *   при открытой модалке — только среди её цепочки. Окно, источник и потомки слоя,
 *   в том числе в других порталах, считаются «внутри»;
 * - в запрос закрытия передаёт причину (`OverlayCloseReason`);
 * - закрытие выполняет колбэк слоя; один получатель на Escape, к предку запрос не уходит;
 * - ведёт счётчик держателей блокировки прокрутки страницы: блокировка снимается после последнего;
 * - изолирует фон верхнего модального слоя: ветки `body` вне узла его портала получают `inert`,
 *   включая предыдущие модалки. Немодальные потомки остаются доступны, потому что их порталы
 *   лежат внутри диалога владельца.
 *
 * Порядок наложения в Managed задаётся DOM в общем хосте провайдера.
 *
 * Планируется:
 * - фазы слоя в реестре (`opening` / `open` / `closing`) и цели фокуса и прокрутки;
 * - жизненный цикл с удержанием слоя в стеке до конца exit-анимации;
 * - возможность отложить запрос закрытия (defer);
 * - блокировка прокрутки произвольного контейнера, а не только страницы;
 * - удержание изоляции фона на время exit-анимации модального слоя.
 */
export class OverlayManager {
    private layers = new Map<string, OverlayLayer>();

    private scrollLockHolders = new Set<string>();

    private isolation: ModalIsolation | null = null;

    private topModalId: string | undefined;

    private readonly onTopModalChange?: (id: string | undefined) => void;

    constructor(onTopModalChange?: (id: string | undefined) => void) {
        this.onTopModalChange = onTopModalChange;
    }

    register(layer: OverlayLayer) {
        // Закрытие слоя по группе
        if (layer.group) {
            const idsToClose = new Set<string>();

            // Получаем все слои, которые находятся в группе и не являются текущим слоем или предком текущего слоя
            this.layers.forEach((current) => {
                if (current.id === layer.id || current.group !== layer.group) {
                    return;
                }

                // Вложенная цепочка: открытие дочернего не закрывает предка
                if (this.isAncestor(current.id, layer)) {
                    return;
                }

                idsToClose.add(current.id);

                // Получаем всех потомков слоя и добавляем их в список для закрытия
                this.getDescendants(current.id).forEach((descendant) => {
                    idsToClose.add(descendant.id);
                });
            });

            idsToClose.forEach((id) => {
                this.layers.get(id)?.onCloseRequest('replace');
            });
        }

        // Временные слои фона закрываются при открытии модалки.
        // Предков не трогаем: их снятие закрыло бы саму модалку как потомка.
        if (layer.modal) {
            const idsToClose = new Set<string>();

            this.layers.forEach((current) => {
                if (
                    current.id === layer.id ||
                    current.modal ||
                    current.closeOnModal === false ||
                    this.isAncestor(current.id, layer)
                ) {
                    return;
                }

                idsToClose.add(current.id);
                this.getDescendants(current.id).forEach((descendant) => {
                    idsToClose.add(descendant.id);
                });
            });

            idsToClose.forEach((id) => {
                this.layers.get(id)?.onCloseRequest('replace');
            });
        }

        this.layers.set(layer.id, layer);

        // Если это первый слой, подписываемся на Escape и клик снаружи
        if (this.layers.size === 1) {
            document.addEventListener('keydown', this.handleKeyDown);
            document.addEventListener('click', this.handleClick);
        }

        this.syncModalState();
    }

    /** Обновляет правила закрытия уже открытого слоя, не снимая его и не закрывая потомков. */
    updateLayer(id: string, patch: Pick<OverlayLayer, 'closeOnOutside' | 'closeOnEscape' | 'closeOnModal'>) {
        const layer = this.layers.get(id);

        if (!layer) {
            return;
        }

        Object.assign(layer, patch);
    }

    /** Обновляет DOM-корень зарегистрированного слоя. */
    setLayerRoot(id: string, root: Element | null) {
        const layer = this.layers.get(id);

        if (!layer || layer.root === root) {
            return;
        }

        layer.root = root;
        this.syncModalState();
    }

    /** Обновляет источник уже зарегистрированного слоя. */
    setLayerReference(id: string, reference: Element | null) {
        const layer = this.layers.get(id);

        if (!layer || layer.reference === reference) {
            return;
        }

        layer.reference = reference;
    }

    unregister(id: string) {
        const layer = this.layers.get(id);

        if (!layer) {
            return;
        }

        // Закрываем всех потомков слоя
        this.getDescendants(id).forEach((descendant) => {
            descendant.onCloseRequest('owner-unmount');
        });

        this.layers.delete(id);

        // Если это последний слой, отписываемся от Escape и клика снаружи
        if (this.layers.size === 0) {
            document.removeEventListener('keydown', this.handleKeyDown);
            document.removeEventListener('click', this.handleClick);
        }

        this.syncModalState();
    }

    private getTopModal(): OverlayLayer | undefined {
        return Array.from(this.layers.values())
            .filter((layer) => layer.modal)
            .pop();
    }

    private getAllowedElements(): Element[] {
        const root = this.getTopModal()?.root;

        return root ? [root] : [];
    }

    private syncModalState() {
        const topModal = this.getTopModal();
        const topModalId = topModal?.id;

        if (this.topModalId !== topModalId) {
            this.topModalId = topModalId;
            this.onTopModalChange?.(topModalId);
        }

        if (!topModal) {
            this.isolation?.release();
            this.isolation = null;
            return;
        }

        if (!this.isolation) {
            this.isolation = acquireModalIsolation(() => this.getAllowedElements());
            return;
        }

        this.isolation.update();
    }

    // Получаем всех потомков слоя
    private getDescendants(ownerId: string): OverlayLayer[] {
        return Array.from(this.layers.values()).filter((layer) => this.isAncestor(ownerId, layer));
    }

    // Проверяем, является ли слой предком другого слоя
    private isAncestor(ancestorId: string, layer: OverlayLayer): boolean {
        let currentId = layer.ownerId;

        while (currentId) {
            if (currentId === ancestorId) {
                return true;
            }

            currentId = this.layers.get(currentId)?.ownerId;
        }

        return false;
    }

    private handleKeyDown = (event: KeyboardEvent) => {
        // Обработанный содержимым Escape и ввод через IME не закрывают слой
        if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing) {
            return;
        }

        const top = this.getEscapeLayer();

        if (!top) {
            return;
        }

        event.preventDefault();
        event.stopPropagation();
        top.onCloseRequest('escape');
    };

    /**
     * Получатель Escape: верхний слой с `closeOnEscape`.
     * При открытой модалке это она сама или её потомок; фоновый слой, открытый позже, событие не получает.
     */
    private getEscapeLayer(): OverlayLayer | undefined {
        const topModal = this.getTopModal();

        return this.getLayers()
            .reverse()
            .find((layer) => {
                if (layer.closeOnEscape === false) {
                    return false;
                }

                if (!topModal) {
                    return true;
                }

                return layer.id === topModal.id || this.isAncestor(topModal.id, layer);
            });
    }

    /** Есть ли над слоем открытый слой, который закрывается кликом снаружи. */
    hasOutsideLayerAbove(id: string): boolean {
        const layers = this.getLayers();
        const index = layers.findIndex((layer) => layer.id === id);

        return (
            index !== -1 &&
            layers.slice(index + 1).some((layer) => layer.closeOnOutside !== false && this.isInActiveModalChain(layer))
        );
    }

    // Последний открытый слой, который закрывается кликом снаружи
    private getTopOutsideLayer(): OverlayLayer | undefined {
        return this.getLayers()
            .reverse()
            .find((layer) => layer.closeOnOutside !== false && this.isInActiveModalChain(layer));
    }

    /** При открытой модалке клик снаружи относится только к ней и её потомкам. */
    private isInActiveModalChain(layer: OverlayLayer): boolean {
        const topModal = this.getTopModal();

        if (!topModal) {
            return true;
        }

        return layer.id === topModal.id || this.isAncestor(topModal.id, layer);
    }

    // Клик внутри окна или источника слоя либо любого его потомка
    private isInsideLayer(layer: OverlayLayer, target: Node): boolean {
        return [layer, ...this.getDescendants(layer.id)].some(({ root, reference }) =>
            Boolean(root?.contains(target) || reference?.contains(target)),
        );
    }

    // Клик снаружи запрашивает закрытие слоя
    private handleClick = (event: MouseEvent) => {
        const target = event.target as Node | null;
        const top = this.getTopOutsideLayer();

        if (!target || !top || isInsideNotification(target) || this.isInsideLayer(top, target)) {
            return;
        }

        top.onCloseRequest('outside');
    };

    /** Добавляет слой в держатели блокировки прокрутки страницы. Повторный вызов с тем же id игнорируется. */
    acquireScrollLock(id: string) {
        if (this.scrollLockHolders.has(id)) {
            return;
        }

        this.scrollLockHolders.add(id);

        if (this.scrollLockHolders.size === 1) {
            acquirePageScrollLock();
        }
    }

    /** Убирает слой из держателей; блокировка снимается после последнего. */
    releaseScrollLock(id: string) {
        if (!this.scrollLockHolders.delete(id)) {
            return;
        }

        if (this.scrollLockHolders.size === 0) {
            releasePageScrollLock();
        }
    }

    getLayers(): OverlayLayer[] {
        return Array.from(this.layers.values());
    }
}
