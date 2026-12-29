import type { CSSProperties, ReactNode } from 'react';
import { describe, it } from 'node:test';
import { expectTypeOf } from 'expect-type';
import {
    hideNotification,
    notificationClasses,
    notificationTokens,
    showNotification,
} from '@salutejs/plasma-new-hope/beta';
import type { ShowNotificationOptions, ShowNotificationProps } from '@salutejs/plasma-new-hope/beta';

describe('Beta Notification API', () => {
    it('Shows, updates and hides a notification through methods', () => {
        expectTypeOf(showNotification).toEqualTypeOf<ShowNotificationProps>();
        expectTypeOf(showNotification('Файл загружен')).toEqualTypeOf<string>();
        expectTypeOf(hideNotification).toEqualTypeOf<(id: string) => void>();
        expectTypeOf<ShowNotificationOptions>().not.toHaveProperty('opened');
        expectTypeOf<ShowNotificationOptions>().not.toHaveProperty('children');
        expectTypeOf<ShowNotificationOptions['id']>().toEqualTypeOf<string | undefined>();
        expectTypeOf<ShowNotificationOptions['stacking']>().toEqualTypeOf<boolean | undefined>();
        expectTypeOf<ShowNotificationOptions['duration']>().toEqualTypeOf<number | undefined>();
    });

    it('Content and presentation', () => {
        expectTypeOf<ShowNotificationOptions['position']>().toEqualTypeOf<
            'top-left' | 'top' | 'top-right' | 'bottom-left' | 'bottom' | 'bottom-right' | undefined
        >();
        expectTypeOf<ShowNotificationOptions['layout']>().toEqualTypeOf<'horizontal' | 'vertical' | undefined>();
        expectTypeOf<ShowNotificationOptions['width']>().toEqualTypeOf<CSSProperties['width']>();
        expectTypeOf<ShowNotificationOptions['contentOrientation']>().toEqualTypeOf<
            'horizontal' | 'vertical' | undefined
        >();
        expectTypeOf<ShowNotificationOptions['role']>().toEqualTypeOf<'status' | 'alert' | undefined>();
        expectTypeOf<ShowNotificationOptions['hasClose']>().toEqualTypeOf<boolean | undefined>();
        expectTypeOf<ShowNotificationOptions['hasShadow']>().toEqualTypeOf<boolean | undefined>();
        expectTypeOf<ShowNotificationOptions>().not.toHaveProperty('closeLabel');
        expectTypeOf<ShowNotificationOptions['description']>().toEqualTypeOf<ReactNode>();
        expectTypeOf<ShowNotificationOptions['contentBefore']>().toEqualTypeOf<ReactNode>();
        expectTypeOf<ShowNotificationOptions['image']>().toEqualTypeOf<ReactNode>();
        expectTypeOf<ShowNotificationOptions['actions']>().toEqualTypeOf<ReactNode>();
        expectTypeOf<ShowNotificationOptions['onClose']>().toEqualTypeOf<(() => void) | undefined>();
        expectTypeOf(notificationClasses.title).toEqualTypeOf<string>();
        expectTypeOf(notificationTokens.background).toEqualTypeOf<string>();
        expectTypeOf(notificationTokens.imageOffset).toEqualTypeOf<string>();
    });

    it('Supports card attributes through showNotification', () => {
        expectTypeOf<ShowNotificationOptions['style']>().toEqualTypeOf<CSSProperties | undefined>();
        expectTypeOf<ShowNotificationOptions['className']>().toEqualTypeOf<string | undefined>();
        expectTypeOf<typeof import('@salutejs/plasma-new-hope/beta')>().not.toHaveProperty('Notification');
    });
});
