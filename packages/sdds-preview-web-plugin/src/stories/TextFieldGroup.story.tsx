import { component, mergeConfig, textFieldGroupConfig } from '@salutejs/plasma-new-hope/styled-components';

const TextFieldGroup = component(mergeConfig(textFieldGroupConfig as any, {}));

const toItems = (values: string[]) => values.map((value) => ({ value, label: value }));

const chips = ['Первый', 'Второй'];

const TextFieldGroupDefault = {
    name: 'Default',
    args: [
        {
            name: 'itemsCount',
            value: 3,
        },
        {
            name: 'isCommonTextFieldStyles',
            value: true,
        },
        {
            // Подпись и чипы полей группы стилизуют свойства TextFieldGroup. По умолчанию поля только с placeholder,
            // как в Storybook.
            name: 'label',
            value: '',
        },
        {
            name: 'labelPlacement',
            value: 'outer',
            items: toItems(['outer', 'inner']),
        },
        {
            name: 'hasChips',
            value: false,
        },
    ],
    render: function Story({ relatedComponents, ...args }: any) {
        const { TextField } = relatedComponents;
        const { itemsCount, label, labelPlacement, hasChips, ...rest } = args;
        const count = Math.max(1, Number(itemsCount) || 1);
        const fieldProps = {
            ...(label ? { label, labelPlacement } : {}),
            ...(hasChips ? { enumerationType: 'chip', chips } : {}),
        };

        return (
            <TextFieldGroup {...rest}>
                {Array.from({ length: count }, (_, i) => (
                    <TextField key={`item:${i}`} placeholder={`input #${i}`} {...fieldProps} />
                ))}
            </TextFieldGroup>
        );
    },
};

export const TextFieldGroupStories = [TextFieldGroupDefault];
