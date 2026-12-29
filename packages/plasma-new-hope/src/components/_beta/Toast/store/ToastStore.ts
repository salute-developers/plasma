import { createMessageStore } from '../../Overlay/messages/createMessageStore';
import type { StoredMessage } from '../../Overlay/messages/createMessageStore';
import type { ShowToastOptions, ToastPosition } from '../Toast.types';

export type StoredToast = StoredMessage<ToastPosition, ShowToastOptions>;

export const {
    show: showToast,
    dismiss: dismissToast,
    hide: hideToast,
    remove: removeToast,
    clear: clearToasts,
    registerManagedViewport,
    useMessages: useToastStore,
} = createMessageStore<ToastPosition, ShowToastOptions>({
    name: 'Toast',
    defaultPosition: 'bottom',
    defaultOptions: {},
    mountViewport: (onRenderError) =>
        import('../ui/StandaloneToastViewport').then(({ mountStandaloneToastViewport }) =>
            mountStandaloneToastViewport(onRenderError),
        ),
});
