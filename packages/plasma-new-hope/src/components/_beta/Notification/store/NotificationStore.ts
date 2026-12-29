import { createMessageStore } from '../../Overlay/messages/createMessageStore';
import type { StoredMessage } from '../../Overlay/messages/createMessageStore';
import type { NotificationPosition, ShowNotificationOptions } from '../Notification.types';

export const DEFAULT_NOTIFICATION_POSITION = 'bottom-right';

export type StoredNotification = StoredMessage<NotificationPosition, ShowNotificationOptions>;

export const {
    show: showNotification,
    dismiss: dismissNotification,
    hide: hideNotification,
    remove: removeNotification,
    discard: discardNotification,
    clear: clearNotifications,
    registerManagedViewport: registerManagedNotificationViewport,
    useMessages: useNotificationStore,
} = createMessageStore<NotificationPosition, ShowNotificationOptions>({
    name: 'Notification',
    defaultPosition: DEFAULT_NOTIFICATION_POSITION,
    defaultOptions: {},
    defaultStacking: true,
    preferManaged: true,
    mountViewport: (onRenderError) =>
        import('../ui/StandaloneNotificationViewport').then(({ mountStandaloneNotificationViewport }) =>
            mountStandaloneNotificationViewport(onRenderError),
        ),
});
