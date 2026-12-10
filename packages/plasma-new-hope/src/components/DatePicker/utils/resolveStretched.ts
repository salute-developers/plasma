import type { DatePickerCalendarProps } from '../DatePickerBase.types';

export const resolveStretched = (stretched: DatePickerCalendarProps['stretched']) => {
    if (typeof stretched === 'object') {
        return {
            field: Boolean(stretched.field),
            dropdown: Boolean(stretched.dropdown),
        };
    }

    return {
        field: Boolean(stretched),
        dropdown: Boolean(stretched),
    };
};
