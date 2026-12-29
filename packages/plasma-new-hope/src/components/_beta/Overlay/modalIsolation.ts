export type ModalIsolation = {
    /** Пересчитывает разрешённую зону, если эта изоляция сейчас активна. */
    update: () => void;
    release: () => void;
};

type IsolationEntry = {
    getAllowedElements: () => Element[];
    cleanup: (() => void) | null;
};

const LIVE_REGION_SELECTOR = '[aria-live="polite"],[aria-live="assertive"],[role="status"],[role="alert"],output';
const messageElements = new Set<HTMLElement>();
const notificationCards = new Set<HTMLElement>();

export const isInsideNotification = (target: Node) =>
    Array.from(notificationCards).some((card) => card.contains(target));

export const getModalExemptElements = () =>
    typeof document === 'undefined'
        ? []
        : [...document.querySelectorAll(LIVE_REGION_SELECTOR), ...messageElements].filter((element) =>
              document.body.contains(element),
          );

// Активна только последняя изоляция: предыдущие модалки тоже остаются за её пределами
const stack: IsolationEntry[] = [];

const markOutside = (allowedElements: Element[]) => {
    const { body } = document;
    const allowed = allowedElements.filter((element) => body.contains(element));

    if (!allowed.length) {
        return null;
    }

    const avoid = allowed.concat(getModalExemptElements());
    const stop = new Set<Element>(avoid);
    const keep = new Set<Element>();
    const marked: Element[] = [];

    avoid.forEach((element) => {
        let current: Element | null = element;

        while (current && !keep.has(current)) {
            keep.add(current);
            current = current.parentElement;
        }
    });

    const walk = (parent: Element) => {
        if (stop.has(parent)) {
            return;
        }

        Array.from(parent.children).forEach((node) => {
            if (node.tagName === 'SCRIPT') {
                return;
            }

            if (keep.has(node)) {
                walk(node);
                return;
            }

            // Узлы, которые уже inert, остаются под контролем приложения
            if (!node.hasAttribute('inert')) {
                node.setAttribute('inert', '');
                marked.push(node);
            }
        });
    };

    walk(body);

    return () => {
        marked.forEach((node) => node.removeAttribute('inert'));
    };
};

const resetTop = () => {
    const top = stack[stack.length - 1];

    if (top) {
        top.cleanup?.();
        top.cleanup = null;
    }
};

const applyTop = () => {
    const top = stack[stack.length - 1];

    if (top) {
        top.cleanup = markOutside(top.getAllowedElements());
    }
};

const updateTop = () => {
    resetTop();
    applyTop();
};

const registerMessageElement = (element: HTMLElement) => {
    // Сообщение может появиться после открытия модалки, в том числе в отдельном React root.
    messageElements.add(element);
    updateTop();

    return () => {
        messageElements.delete(element);
        updateTop();
    };
};

export const registerMessageCloseButton = registerMessageElement;

export const registerNotificationCard = (card: HTMLElement) => {
    notificationCards.add(card);
    const unregister = registerMessageElement(card);
    return () => {
        notificationCards.delete(card);
        unregister();
    };
};

/**
 * Делает недоступными (`inert`) ветки `body` вне разрешённой зоны.
 * Предки разрешённых элементов, например хост порталов, не блокируются.
 */
export const acquireModalIsolation = (getAllowedElements: () => Element[]): ModalIsolation => {
    if (typeof document === 'undefined') {
        return { update: () => {}, release: () => {} };
    }

    const entry: IsolationEntry = { getAllowedElements, cleanup: null };

    resetTop();
    stack.push(entry);
    applyTop();

    return {
        update: () => {
            if (stack[stack.length - 1] !== entry) {
                return;
            }

            updateTop();
        },
        release: () => {
            const index = stack.indexOf(entry);

            if (index === -1) {
                return;
            }

            if (index !== stack.length - 1) {
                stack.splice(index, 1);
                return;
            }

            resetTop();
            stack.pop();
            applyTop();
        },
    };
};
