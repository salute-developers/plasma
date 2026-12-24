import type { ReactNode } from 'react';
import { describe, it } from 'node:test';
import { expectTypeOf } from 'expect-type';
import { hideToast, showToast, toastClasses, toastTokens } from '@salutejs/plasma-new-hope/beta';
import type { ShowToastOptions, ShowToastProps, ToastPosition, ToastShape } from '@salutejs/plasma-new-hope/beta';

describe('Beta Toast API', () => {
    it('Shows, updates and hides a message through methods', () => {
        expectTypeOf(showToast).toEqualTypeOf<ShowToastProps>();
        expectTypeOf(showToast('Saved')).toEqualTypeOf<string>();
        expectTypeOf(showToast('Saved', { id: 'save-result', stacking: true, duration: 4000 })).toEqualTypeOf<string>();
        expectTypeOf(hideToast).toEqualTypeOf<(id: string) => void>();
        expectTypeOf<ShowToastOptions>().not.toHaveProperty('opened');
        expectTypeOf<ShowToastOptions>().not.toHaveProperty('children');
        expectTypeOf<ShowToastOptions['duration']>().toEqualTypeOf<number | undefined>();
        expectTypeOf<ShowToastOptions['onClose']>().toEqualTypeOf<(() => void) | undefined>();
    });

    it('Content and presentation', () => {
        expectTypeOf<ShowToastOptions['role']>().toEqualTypeOf<'status' | 'alert' | undefined>();
        expectTypeOf<ShowToastOptions['closeLabel']>().toEqualTypeOf<string | undefined>();
        expectTypeOf<ShowToastOptions['hasClose']>().toEqualTypeOf<boolean | undefined>();
        expectTypeOf<ShowToastOptions['hasShadow']>().toEqualTypeOf<boolean | undefined>();
        expectTypeOf<ShowToastOptions['loading']>().toEqualTypeOf<boolean | undefined>();
        expectTypeOf<ShowToastOptions['contentBefore']>().toEqualTypeOf<ReactNode>();
        expectTypeOf<ShowToastOptions['shape']>().toEqualTypeOf<ToastShape | undefined>();
        expectTypeOf<ShowToastOptions['position']>().toEqualTypeOf<ToastPosition | undefined>();
        expectTypeOf<ToastShape>().toEqualTypeOf<'default' | 'pilled'>();
        expectTypeOf<ToastPosition>().toEqualTypeOf<'top' | 'bottom'>();
        expectTypeOf(toastClasses.title).toEqualTypeOf<string>();
        expectTypeOf(toastTokens.backgroundColor).toEqualTypeOf<string>();
    });
});
