import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { registry } from '../src/registry';

type Story = { name: string; args: Array<{ name: string; value: unknown }>; render: (props: any) => any };

const story = (component: string, name = 'Default') =>
    (registry as Record<string, { stories: Story[] }>)[component].stories.find((item) => item.name === name)!;

/** Отрисовка story со значениями аргументов по умолчанию и заменами [args]. */
const renderStory = (component: string, args: Record<string, unknown> = {}, relatedComponents: any = {}) => {
    const { args: defaults, render: Story } = story(component);
    const props = { ...Object.fromEntries(defaults.map((arg) => [arg.name, arg.value])), ...args };

    return render(<Story relatedComponents={relatedComponents} {...props} />);
};

describe('аргументы story доходят до ядра', () => {
    it('Steps: completedSteps делает первые шаги пройденными, следующий активным', () => {
        const { container } = renderStory('Steps', { quantity: 4, completedSteps: 2 });
        const steps = [...container.querySelectorAll('.step-item')];

        expect(steps).toHaveLength(4);
        expect(steps.map((step) => step.classList.contains('item-active'))).toEqual([false, false, true, false]);
        expect(steps.map((step) => step.classList.contains('item-inactive'))).toEqual([false, false, false, true]);
    });

    it('Steps: по умолчанию первый шаг активен, как в Storybook', () => {
        const { container } = renderStory('Steps', { quantity: 3 });

        expect(container.querySelector('.step-item')!.classList.contains('item-active')).toBe(true);
    });

    it('Steps: loading передаётся ядру как hasLoader и не попадает в DOM атрибутом', () => {
        const idle = renderStory('Steps').container.innerHTML;
        const { container } = renderStory('Steps', { loading: true });

        expect(container.innerHTML).not.toBe(idle);
        expect(container.querySelector('[loading]')).toBeNull();
    });

    it('StepItem: один шаг по умолчанию, с пройденными шагами — они и активный', () => {
        expect(renderStory('StepItem').container.querySelectorAll('.step-item')).toHaveLength(1);
        const steps = [...renderStory('StepItem', { completedSteps: 1 }).container.querySelectorAll('.step-item')];

        expect(steps.map((step) => step.classList.contains('item-active'))).toEqual([false, true]);
    });

    it('StepItem: пройденный шаг получает hovered при наведении, как в Steps', () => {
        for (const component of ['Steps', 'StepItem']) {
            const { container, unmount } = renderStory(component, { quantity: 3, completedSteps: 1 });
            const completed = container.querySelector('.step-item')!;

            fireEvent.mouseOver(completed.firstElementChild!);
            expect(completed.classList.contains('item-hovered')).toBe(true);
            unmount();
        }
    });

    it.each(['Steps', 'StepItem'])('%s: disabled остаётся при смене числа пройденных шагов', (component) => {
        const { container, rerender } = renderStory(component, { quantity: 3, completedSteps: 1, disabled: true });
        const { args, render: Story } = story(component);
        const props = { ...Object.fromEntries(args.map((arg) => [arg.name, arg.value])), quantity: 3, disabled: true };

        rerender(<Story relatedComponents={{}} {...props} completedSteps={2} />);
        const steps = [...container.querySelectorAll('.step-item')];

        expect(steps.length).toBeGreaterThan(1);
        expect(steps.every((step) => step.classList.contains('item-disabled'))).toBe(true);
    });

    it('Steps и StepItem: огромное число шагов ограничено 20', () => {
        const huge = 1_000_000_000;

        expect(renderStory('Steps', { quantity: huge }).container.querySelectorAll('.step-item')).toHaveLength(20);
        expect(renderStory('StepItem', { completedSteps: huge }).container.querySelectorAll('.step-item')).toHaveLength(
            20,
        );
    });

    it.each(['Select', 'Combobox'])('%s: подсказка только при hasHint', (component) => {
        expect(renderStory(component, { hasHint: false }).container.querySelector('.textfield-has-hint')).toBeNull();
        expect(renderStory(component, { hasHint: true }).container.querySelector('.textfield-has-hint')).not.toBeNull();
    });

    it('InformationWrapper: подсказка только при hasHint', () => {
        const withHint = renderStory('InformationWrapper', { hasHint: true }).container.innerHTML;
        const withoutHint = renderStory('InformationWrapper', { hasHint: false }).container.innerHTML;

        expect(withoutHint).not.toBe(withHint);
    });

    it('TextFieldGroup: подпись и чипы передаются полям, а не корню группы', () => {
        const TextField = (props: any) => (
            <div
                data-field
                data-label={props.label ?? ''}
                data-placement={props.labelPlacement ?? ''}
                data-chips={(props.chips ?? []).join(',')}
            />
        );
        const plain = renderStory('TextFieldGroup', {}, { TextField }).container;
        expect([...plain.querySelectorAll('[data-field]')].map((field) => field.getAttribute('data-label'))).toEqual([
            '',
            '',
            '',
        ]);

        const { container } = renderStory(
            'TextFieldGroup',
            { label: 'Подпись', labelPlacement: 'inner', hasChips: true },
            { TextField },
        );
        const field = container.querySelector('[data-field]')!;
        expect(field.getAttribute('data-label')).toBe('Подпись');
        expect(field.getAttribute('data-placement')).toBe('inner');
        expect(field.getAttribute('data-chips')).toBe('Первый,Второй');
        expect(container.querySelector('[label], [haschips]')).toBeNull();
    });

    it('Tabs: подписи из аргумента labels по кругу, третья вкладка неактивна', () => {
        const { container } = renderStory('Tabs', { itemQuantity: 3, labels: 'Один, Очень длинная подпись вкладки' });
        const tabs = [...container.querySelectorAll('[role="tab"]')];

        expect(tabs.map((tab) => tab.textContent)).toEqual(['Один', 'Очень длинная подпись вкладки', 'Один']);
        expect(tabs.map((tab) => tab.hasAttribute('disabled'))).toEqual([false, false, true]);
    });
});
