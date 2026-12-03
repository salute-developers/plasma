import React from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { Select } from 'src/examples/components/Select/Select';
import { Combobox } from 'src/examples/components/Combobox/Combobox';
import { Autocomplete } from 'src/examples/components/Autocomplete/Autocomplete';

const items = [{ value: 'one', label: 'Один' }];
const suggestions = [{ label: 'Один' }];

const findLabel = () => Array.from(document.querySelectorAll('label')).find((node) => node.textContent === 'Подпись');

// INFO: Компоненты со встроенным TextField передают ему канал _runtimeProps; без канала на xs внутренней подписи нет.
const cases: Array<[string, (props: Record<string, unknown>) => React.ReactElement]> = [
    ['Select', (props) => <Select items={items} {...(props as any)} />],
    ['Combobox', (props) => <Combobox items={items} {...(props as any)} />],
    ['Autocomplete', (props) => <Autocomplete suggestions={suggestions} {...(props as any)} />],
];

describe.each(cases)('%s: _runtimeProps.labelPlacement', (_, renderComponent) => {
    it('xs + inner по каналу: внутренняя подпись отображается', async () => {
        await render(
            renderComponent({
                size: 'xs',
                label: 'Подпись',
                labelPlacement: 'inner',
                _runtimeProps: { labelPlacement: 'inner' },
            }),
        );

        expect(findLabel()).toBeDefined();
    });

    it('xs + inner без канала: внутренней подписи нет, как раньше', async () => {
        await render(renderComponent({ size: 'xs', label: 'Подпись', labelPlacement: 'inner' }));

        expect(findLabel()).toBeUndefined();
    });

    it('none по каналу на m: подписи нет', async () => {
        await render(
            renderComponent({
                size: 'm',
                label: 'Подпись',
                labelPlacement: 'outer',
                _runtimeProps: { labelPlacement: 'none' },
            }),
        );

        expect(findLabel()).toBeUndefined();
    });

    it('m + outer без канала: подпись снаружи, как раньше', async () => {
        await render(renderComponent({ size: 'm', label: 'Подпись', labelPlacement: 'outer' }));

        expect(findLabel()).toBeDefined();
    });
});
