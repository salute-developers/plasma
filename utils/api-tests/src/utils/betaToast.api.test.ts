import { describe, it } from 'node:test';
import { expectTypeOf } from 'expect-type';
import * as cs from '@salutejs/sdds-cs/beta';
import * as finai from '@salutejs/sdds-finai/beta';
import * as insolNext from '@salutejs/sdds-insol-next/beta';
import * as giga from '@salutejs/plasma-giga/beta';

describe('Beta Toast in vertical packages', () => {
    it('exports imperative methods, tokens, and the overlay provider', () => {
        for (const vertical of [cs, finai, insolNext, giga]) {
            expectTypeOf(vertical.showToast('Изменения сохранены', { stacking: true })).toEqualTypeOf<string>();
            expectTypeOf(vertical.hideToast).toEqualTypeOf<(id: string) => void>();
            expectTypeOf(vertical.toastTokens.backgroundColor).toEqualTypeOf<string>();
            expectTypeOf(vertical.toastClasses.root).toEqualTypeOf<string>();
            expectTypeOf(vertical.OverlayProvider).toEqualTypeOf<typeof cs.OverlayProvider>();
        }
    });

    it('accepts the beta appearances with the legacy size of each vertical', () => {
        expectTypeOf<cs.ShowToastOptions['size']>().toEqualTypeOf<'s' | undefined>();
        expectTypeOf<finai.ShowToastOptions['size']>().toEqualTypeOf<'m' | undefined>();
        expectTypeOf<insolNext.ShowToastOptions['size']>().toEqualTypeOf<'m' | undefined>();
        expectTypeOf<giga.ShowToastOptions['size']>().toEqualTypeOf<'m' | undefined>();
        expectTypeOf<cs.ShowToastOptions['appearance']>().toEqualTypeOf<
            'default' | 'coloredText' | 'tinted' | undefined
        >();
        expectTypeOf<finai.ShowToastOptions['appearance']>().toEqualTypeOf<cs.ShowToastOptions['appearance']>();
        expectTypeOf<insolNext.ShowToastOptions['appearance']>().toEqualTypeOf<cs.ShowToastOptions['appearance']>();
        expectTypeOf<giga.ShowToastOptions['appearance']>().toEqualTypeOf<cs.ShowToastOptions['appearance']>();
        expectTypeOf<cs.ShowToastOptions>().not.toHaveProperty('opened');
    });
});
