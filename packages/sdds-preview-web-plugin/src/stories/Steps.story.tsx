import { IconMic } from '@salutejs/plasma-icons';
import { useEffect, useState } from 'react';
import { component, mergeConfig, stepItemConfig, stepsConfig } from '@salutejs/plasma-new-hope/styled-components';

const buildSteps = (stepsThemeConfig: unknown, stepItemThemeConfig: unknown) => {
    const StepItem = component(mergeConfig(stepItemConfig as any, (stepItemThemeConfig ?? {}) as any));

    return component(mergeConfig(stepsConfig(StepItem as any) as any, (stepsThemeConfig ?? {}) as any));
};

const toItems = (values: string[]) => values.map((value) => ({ value, label: value }));

const stepsArgs = [
    {
        name: 'quantity',
        value: 6,
    },
    {
        name: 'title',
        value: 'Title',
    },
    {
        name: 'content',
        value: 'Content',
    },
    {
        name: 'orientation',
        value: 'horizontal',
        items: toItems(['horizontal', 'vertical']),
    },
    {
        name: 'contentAlign',
        value: 'left',
        items: toItems(['left', 'center', 'right']),
    },
    {
        name: 'indicatorType',
        value: 'numbered',
        items: toItems(['numbered', 'bullet', 'icon']),
    },
    {
        name: 'hasLine',
        value: true,
    },
    {
        name: 'simple',
        value: false,
    },
    {
        name: 'disabled',
        value: false,
    },
    {
        name: 'loading',
        value: false,
    },
    {
        // Пройденные шаги видны в превью сразу: цвета пройденного шага и линии задаёт StepItem.
        name: 'completedSteps',
        value: 0,
    },
];

/** Предел числа шагов: инспектор принимает любое целое, а массив шагов строится по нему. */
const MAX_STEPS = 20;

/** Число шагов от 1 до `MAX_STEPS`. */
const stepCount = (value: unknown) => Math.min(MAX_STEPS, Math.max(1, Math.trunc(Number(value)) || 1));

/** Статус шага: первые `completed` шагов пройдены, следующий активен. */
const statusOf = (index: number, completed: number) => {
    if (index < completed) return 'completed';

    return index === completed ? 'active' : 'inactive';
};

const buildItems = ({ quantity, title, content, indicatorType, simple, size, completedSteps }: any) =>
    Array.from({ length: stepCount(quantity) }, (_, index) => {
        const status = statusOf(index, Math.max(0, Number(completedSteps) || 0));
        const indicator =
            // eslint-disable-next-line no-nested-ternary
            indicatorType === 'bullet' ? undefined : indicatorType === 'icon' ? (
                <IconMic color="inherit" size={size === 'xs' || size === 's' ? 'xs' : 's'} />
            ) : (
                index + 1
            );

        return simple ? { indicator, status } : { title, content, indicator, status };
    });

const useSteps = (args: any) => {
    const { quantity, title, content, indicatorType, simple, size, disabled, completedSteps } = args;
    const [items, setItems] = useState<any[]>([]);

    // `disabled` входит в каждое построение шагов: иначе смена другого аргумента снимала бы его с шагов.
    useEffect(() => {
        setItems(
            buildItems({ quantity, title, content, indicatorType, simple, size, completedSteps }).map((item) => ({
                ...item,
                disabled,
            })),
        );
    }, [quantity, title, content, indicatorType, simple, size, completedSteps, disabled]);

    const onChange = (_item: any, index: number, prevIndex?: number) => {
        setItems((current) =>
            current.map((item, i) => {
                if (i === index) {
                    return { ...item, status: 'active' };
                }
                if (i === prevIndex) {
                    return { ...item, status: 'completed' };
                }

                return item;
            }),
        );
    };

    return { items, onChange };
};

const StepsDefault = {
    name: 'Default',
    args: stepsArgs,
    render: function Story({ relatedComponents, ...args }: any) {
        const { quantity, title, content, indicatorType, simple, loading, completedSteps, ...rest } = args;
        const Steps = buildSteps(relatedComponents.StepsConfig, relatedComponents.StepItemConfig);
        const { items, onChange } = useSteps({
            quantity,
            title,
            content,
            indicatorType,
            simple,
            size: rest.size,
            disabled: rest.disabled,
            completedSteps,
        });

        return (
            <div style={{ width: '100%', minWidth: 0, overflowX: 'auto' }}>
                {/* Ядро ждёт `hasLoader`; имя аргумента `loading` — как в Storybook. */}
                <Steps {...rest} hasLoader={loading} items={items} onChange={onChange} />
            </div>
        );
    },
};

export const StepsStories = [StepsDefault];

const StepItemDefault = {
    name: 'Default',
    args: stepsArgs.filter((arg) => !['quantity', 'orientation', 'contentAlign'].includes(arg.name)),
    render: function Story({ relatedComponents, ...args }: any) {
        const { title, content, indicatorType, simple, loading, completedSteps, ...rest } = args;
        const Steps = buildSteps(relatedComponents.StepsConfig, relatedComponents.StepItemConfig);
        // Один шаг, как в Storybook; с пройденными шагами — они и активный шаг, чтобы была видна линия.
        const completed = stepCount(Number(completedSteps) + 1) - 1;
        // Шаги кликабельны, как в Steps: ядро ставит состояние `hovered` только интерактивному шагу.
        const { items, onChange } = useSteps({
            quantity: completed + 1,
            title,
            content,
            indicatorType,
            simple,
            size: rest.size,
            disabled: rest.disabled,
            completedSteps: completed,
        });

        return <Steps {...rest} hasLoader={loading} items={items} onChange={onChange} />;
    },
};

export const StepItemStories = [StepItemDefault];
