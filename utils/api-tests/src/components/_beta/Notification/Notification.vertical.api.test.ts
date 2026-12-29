import { describe, it } from 'node:test';
import { expectTypeOf } from 'expect-type';
import type { ShowNotificationOptions as GigaOptions } from '@salutejs/plasma-giga/beta';
import type { ShowNotificationOptions as CsOptions } from '@salutejs/sdds-cs/beta';
import type { ShowNotificationOptions as FinAiOptions } from '@salutejs/sdds-finai/beta';
import type { ShowNotificationOptions as InsolNextOptions } from '@salutejs/sdds-insol-next/beta';
import { showNotification as showGigaNotification } from '@salutejs/plasma-giga/beta';
import { showNotification as showCsNotification } from '@salutejs/sdds-cs/beta';
import { showNotification as showFinAiNotification } from '@salutejs/sdds-finai/beta';
import { showNotification as showInsolNextNotification } from '@salutejs/sdds-insol-next/beta';

describe('Beta Notification vertical API', () => {
    it('Offers appearance instead of the core layout option', () => {
        type Options = GigaOptions | CsOptions | FinAiOptions | InsolNextOptions;

        expectTypeOf<Options['appearance']>().toEqualTypeOf<'horizontal' | 'vertical' | undefined>();
        expectTypeOf<Options>().not.toHaveProperty('layout');
        expectTypeOf<Options>().not.toHaveProperty('opened');
        expectTypeOf<Options>().not.toHaveProperty('stackClassName');
    });

    it('Uses the sizes and views of each vertical', () => {
        type StatusView = 'default' | 'positive' | 'warning' | 'negative' | 'info';

        expectTypeOf<CsOptions['size']>().toEqualTypeOf<'xs' | 'xxs' | undefined>();
        expectTypeOf<CsOptions['view']>().toEqualTypeOf<'default' | undefined>();
        expectTypeOf<FinAiOptions['size']>().toEqualTypeOf<'xs' | 'xxs' | undefined>();
        expectTypeOf<FinAiOptions['view']>().toEqualTypeOf<StatusView | undefined>();
        expectTypeOf<InsolNextOptions['size']>().toEqualTypeOf<'xs' | 'xxs' | undefined>();
        expectTypeOf<InsolNextOptions['view']>().toEqualTypeOf<StatusView | undefined>();
        expectTypeOf<GigaOptions['size']>().toEqualTypeOf<'s' | 'xs' | 'xxs' | undefined>();
        expectTypeOf<GigaOptions['view']>().toEqualTypeOf<StatusView | undefined>();
    });

    it('Exports the configured show method', () => {
        expectTypeOf(showCsNotification).toEqualTypeOf<(title: string, options?: CsOptions) => string>();
        expectTypeOf(showFinAiNotification).toEqualTypeOf<(title: string, options?: FinAiOptions) => string>();
        expectTypeOf(showInsolNextNotification).toEqualTypeOf<(title: string, options?: InsolNextOptions) => string>();
        expectTypeOf(showGigaNotification).toEqualTypeOf<(title: string, options?: GigaOptions) => string>();
    });
});
