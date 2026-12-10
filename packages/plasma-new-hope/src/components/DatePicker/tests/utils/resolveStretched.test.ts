import { describe, expect, it } from 'vitest';

import { resolveStretched } from '../../utils/resolveStretched';

describe('resolveStretched', () => {
    it('applies boolean values to both field and dropdown', () => {
        expect(resolveStretched(undefined)).toEqual({ field: false, dropdown: false });
        expect(resolveStretched(false)).toEqual({ field: false, dropdown: false });
        expect(resolveStretched(true)).toEqual({ field: true, dropdown: true });
    });

    it('resolves field and dropdown independently', () => {
        expect(resolveStretched({})).toEqual({ field: false, dropdown: false });
        expect(resolveStretched({ field: true })).toEqual({ field: true, dropdown: false });
        expect(resolveStretched({ dropdown: true })).toEqual({ field: false, dropdown: true });
        expect(resolveStretched({ field: false, dropdown: true })).toEqual({ field: false, dropdown: true });
        expect(resolveStretched({ field: true, dropdown: false })).toEqual({ field: true, dropdown: false });
        expect(resolveStretched({ field: true, dropdown: true })).toEqual({ field: true, dropdown: true });
    });
});
