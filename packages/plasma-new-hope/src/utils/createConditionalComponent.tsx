import React, { forwardRef } from 'react';
import type {
    ElementType,
    ComponentPropsWithoutRef,
    ComponentType,
    ComponentProps,
    NamedExoticComponent,
    PropsWithoutRef,
    RefAttributes,
} from 'react';

import { DistributiveOmit, RefOf } from '../types';
import type { PolymorphicForwardRefComponent } from '../types/Polymorphic';

type PropsOf<C extends ElementType> = ComponentPropsWithoutRef<C>;

type Merge<A, B> = DistributiveOmit<A, keyof B> & B;

type ConditionalMap = {
    default: ElementType;
    [key: string]: ElementType;
};

type VariantKeys<T> = Exclude<keyof T, 'default'>;

// Для `default`-варианта `appearance` остается необязательным,
// а для остальных вариантов становится обязательным и привязанным к конкретному ключу.
type BuildProps<T extends ConditionalMap> =
    | Merge<
          PropsOf<T['default']>,
          {
              /**
               * Стиль для UI конфигурации
               * Влияет на выбор предустановленного набора токенов
               * @default default
               */
              appearance?: 'default';
          }
      >
    | {
          [K in VariantKeys<T>]: Merge<
              PropsOf<T[K]>,
              {
                  appearance: K;
              }
          >;
      }[VariantKeys<T>];

// `ref` должен подходить любому компоненту из ConditionalMap, поэтому берем объединение всех вариантов.
type BuildRef<T extends ConditionalMap> = RefOf<T[keyof T]>;

// Для настоящего полиморфного компонента извлекает только его собственные пропсы,
// без HTML-пропсов и ref элемента по умолчанию. Обычный forwardRef тоже проходит
// структурную проверку, поэтому при широком DefaultElement возвращает полные ComponentPropsWithoutRef.
type OwnPropsOf<C extends ElementType> = C extends PolymorphicForwardRefComponent<infer DefaultElement, infer OwnProps>
    ? ElementType extends DefaultElement
        ? PropsOf<C>
        : OwnProps
    : PropsOf<C>;

// Собирает собственные пропсы вариантов для полиморфной сигнатуры.
// HTML-пропсы и ref добавляются позже через PolymorphicForwardRefComponent:
// повторное их включение через PropsOf ломало проверку union по appearance.
type BuildOwnProps<T extends ConditionalMap> =
    | Merge<
          OwnPropsOf<T['default']>,
          {
              /**
               * Стиль для UI конфигурации
               * Влияет на выбор предустановленного набора токенов
               * @default default
               */
              appearance?: 'default';
          }
      >
    | {
          [K in VariantKeys<T>]: Merge<
              OwnPropsOf<T[K]>,
              {
                  appearance: K;
              }
          >;
      }[VariantKeys<T>];

type ForwardRefProps<T extends ConditionalMap> = PropsWithoutRef<BuildProps<T>> & RefAttributes<BuildRef<T>>;

// NamedExoticComponent использует тип возврата установленной версии @types/react
// и не добавляет defaultProps и propTypes, несовместимые со styled-components для union-пропсов.
type ForwardRefComponent<T extends ConditionalMap> = NamedExoticComponent<ForwardRefProps<T>>;

// `ComponentProps` приводит перегруженный компонент к его сигнатуре по умолчанию,
// поэтому для полиморфных компонентов, обернутых в createConditionalComponent, нужно сохранить полиморфную сигнатуру.
type ConditionalComponent<T extends ConditionalMap> = T['default'] extends PolymorphicForwardRefComponent<
    infer DefaultElement,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    any
>
    ? ElementType extends DefaultElement
        ? ForwardRefComponent<T>
        : ForwardRefComponent<T> &
              PolymorphicForwardRefComponent<DefaultElement, DistributiveOmit<BuildOwnProps<T>, 'as'>>
    : ForwardRefComponent<T>;

/**
 * Утилита для создания компонента, который выбирает реализацию по `appearance`
 * и при этом сохраняет корректную типизацию пропсов и ref для каждого варианта.
 */
export function createConditionalComponent<T extends ConditionalMap>(components: T): ConditionalComponent<T> {
    type FinalProps = BuildProps<T>;
    type FinalRef = BuildRef<T>;

    return forwardRef<FinalRef, FinalProps>((props, ref) => {
        const { appearance } = props;

        // Если передан известный не-default вариант, рендерим его.
        // Во всех остальных случаях безопасно откатываемся к компоненту по умолчанию.
        const Current =
            appearance && appearance !== 'default' && appearance in components
                ? components[appearance]
                : components.default;

        // После выбора конкретной реализации приводим тип,
        // чтобы корректно пробросить в него пропсы и `ref`.
        const C = Current as ComponentType<any>;

        return <C {...(props as ComponentProps<typeof C>)} ref={ref} />;
    }) as ConditionalComponent<T>;
}
