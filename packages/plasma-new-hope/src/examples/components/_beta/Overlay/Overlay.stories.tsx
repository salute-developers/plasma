import * as React from 'react';
import type { CSSProperties, ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { DoneCircleFill } from '@salutejs/sdds-icons/24/DoneCircleFill';
import { InfoCircleFill } from '@salutejs/sdds-icons/24/InfoCircleFill';

import { OverlayProvider } from '../../../../components/_beta';
import type { ToastPosition } from '../../../../components/_beta/Toast';
import { Button } from '../../Button/Button';
import { Modal } from '../Modal/Modal';
import { hideNotification, showNotification } from '../Notification/Notification';
import type { ShowNotificationOptions } from '../Notification/Notification';
import { Popover } from '../Popover/Popover';
import { useDemoToast } from '../Toast/useDemoToast';
import { Tooltip } from '../Tooltip/Tooltip';

const meta: Meta = {
    title: '_Beta/Overlay/Common',
    parameters: {
        docs: {
            description: {
                component:
                    'Комплексные сценарии координации beta-слоёв через OverlayProvider: стек, закрытие, модальность и сообщения.',
            },
        },
    },
};

export default meta;

const pageStyle: CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    padding: '1.5rem',
    maxWidth: '72rem',
};

const columnsStyle: CSSProperties = {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '3rem',
    alignItems: 'flex-start',
};

const columnStyle: CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
    alignItems: 'flex-start',
    minWidth: '18rem',
};

const rowStyle: CSSProperties = {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '0.75rem',
    alignItems: 'center',
};

const captionStyle: CSSProperties = {
    margin: 0,
    maxWidth: '46rem',
    lineHeight: 1.5,
};

const cardStyle: CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
    alignItems: 'flex-start',
    padding: '1rem',
    border: '1px solid #d9d9d9',
    borderRadius: '0.75rem',
    background: '#fafafa',
    minWidth: '18rem',
};

const popoverBodyStyle: CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
    padding: '0.25rem',
    minWidth: '12rem',
};

const Steps = ({ items }: { items: string[] }) => (
    <ol style={{ margin: 0, paddingLeft: '1.25rem', lineHeight: 1.5, maxWidth: '46rem' }}>
        {items.map((item) => (
            <li key={item}>{item}</li>
        ))}
    </ol>
);

const Scenario = ({
    title,
    description,
    steps,
    children,
}: {
    title: string;
    description: string;
    steps: string[];
    children: ReactNode;
}) => (
    <div style={pageStyle}>
        <h2 style={{ margin: 0 }}>{title}</h2>
        <p style={captionStyle}>{description}</p>
        <Steps items={steps} />
        {children}
    </div>
);

const Column = ({ title, children }: { title: string; children: ReactNode }) => (
    <div style={columnStyle}>
        <h3 style={{ margin: 0 }}>{title}</h3>
        {children}
    </div>
);

const PopoverBody = ({ title, children }: { title: string; children?: ReactNode }) => (
    <div style={popoverBodyStyle}>
        <strong>{title}</strong>
        {children}
    </div>
);

const useDemoNotification = () => {
    const ids = React.useRef(new Set<string>());

    const show = (title: string, options: ShowNotificationOptions) => {
        ids.current.add(showNotification(title, options));
    };

    const hide = React.useCallback(() => {
        ids.current.forEach(hideNotification);
        ids.current.clear();
    }, []);

    React.useLayoutEffect(() => hide, [hide]);

    return { show, hide };
};

const PlaygroundDemo = () => {
    const [modalOpened, setModalOpened] = React.useState(false);
    const [backgroundClicks, setBackgroundClicks] = React.useState(0);
    const { show: showToast } = useDemoToast();
    const notification = useDemoNotification();

    const handleShowToast = () => {
        showToast('Изменения сохранены', {
            duration: 6000,
            appearance: 'coloredText',
            view: 'positive',
            contentBefore: <DoneCircleFill />,
        });
    };

    const handleShowNotification = () => {
        notification.show('Отчёт готов', {
            id: 'overlay-playground-notification',
            position: 'top-right',
            view: 'info',
            description: 'Файл доступен для просмотра',
            contentBefore: <InfoCircleFill />,
        });
    };

    return (
        <Scenario
            title="Комплексный пример OverlayProvider"
            description="Все основные слои открываются в одной области. Подписи ниже описывают ожидаемое поведение Managed-режима."
            steps={[
                'Откройте «Popover A», затем «Popover B»: второй замещает первый, потому что оба входят в группу popover.',
                'Откройте Popover и наведите на «Tooltip»: оба слоя остаются, Escape закрывает верхний.',
                'Откройте Modal: фоновые Popover и Tooltip закрываются, Toast и Notification остаются на экране.',
                'Пока Modal открыта, фоновая кнопка недоступна, страница не прокручивается.',
                'Внутри Modal откройте вложенный Popover. Первый Escape или клик по подложке закрывает Popover, второй — Modal.',
                'Escape закрывает Modal и оставляет Toast и Notification открытыми.',
            ]}
        >
            <div style={rowStyle}>
                <Popover target={<Button>Popover A</Button>}>
                    <PopoverBody title="Popover A">
                        Группа popover: открытие другого Popover закроет этот слой.
                    </PopoverBody>
                </Popover>
                <Popover target={<Button>Popover B</Button>}>
                    <PopoverBody title="Popover B">Этот слой замещает предыдущий Popover той же группы.</PopoverBody>
                </Popover>
                <Tooltip trigger="hover" target={<Button view="secondary">Tooltip</Button>}>
                    Подсказка при наведении. Клик снаружи её не закрывает.
                </Tooltip>
                <Button onClick={() => setModalOpened(true)}>Открыть Modal</Button>
                <Button view="secondary" onClick={handleShowToast}>
                    Показать Toast
                </Button>
                <Button view="secondary" onClick={handleShowNotification}>
                    Показать Notification
                </Button>
            </div>

            <div style={cardStyle}>
                <strong>Фон страницы</strong>
                <p style={captionStyle}>
                    Пока Modal открыта, эта область получает inert: кнопка и поле ввода недоступны.
                </p>
                <div style={rowStyle}>
                    <Button size="s" onClick={() => setBackgroundClicks((count) => count + 1)}>
                        Фоновая кнопка
                    </Button>
                    <span>Нажатий: {backgroundClicks}</span>
                </div>
                <label htmlFor="overlay-background-field">
                    Поле на фоне
                    <input
                        id="overlay-background-field"
                        style={{ display: 'block', marginTop: '0.35rem' }}
                        placeholder="Фокус сюда не должен попасть при Modal"
                    />
                </label>
            </div>

            <div style={{ ...cardStyle, minHeight: '80vh' }}>
                <strong>Длинная страница</strong>
                <p style={captionStyle}>
                    Прокрутите вниз до открытия Modal. При lockScroll страница перестаёт прокручиваться.
                </p>
            </div>

            <Modal opened={modalOpened} onToggle={setModalOpened} aria-label="Диалог комплексного примера">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', minWidth: '22rem' }}>
                    <strong>Modal</strong>
                    <p style={captionStyle}>Фокус остаётся внутри диалога. Tab не уходит на фон.</p>
                    <Popover target={<Button size="s">Вложенный Popover</Button>}>
                        <PopoverBody title="Popover внутри Modal">
                            Escape и клик по подложке сначала закрывают этот слой.
                        </PopoverBody>
                    </Popover>
                    <Button size="s" onClick={() => setModalOpened(false)}>
                        Закрыть Modal
                    </Button>
                </div>
            </Modal>
        </Scenario>
    );
};

export const Playground: StoryObj = {
    name: 'Комплексный пример',
    render: () => (
        <OverlayProvider>
            <PlaygroundDemo />
        </OverlayProvider>
    ),
};

const ModesColumn = ({ title }: { title: string }) => {
    const [modalOpened, setModalOpened] = React.useState(false);

    return (
        <Column title={title}>
            <div style={rowStyle}>
                <Popover outsideClick={false} target={<Button>Первый Popover</Button>}>
                    <PopoverBody title="Первый Popover" />
                </Popover>
                <Popover outsideClick={false} target={<Button>Второй Popover</Button>}>
                    <PopoverBody title="Второй Popover" />
                </Popover>
            </div>
            <Button onClick={() => setModalOpened(true)}>Открыть Modal</Button>
            <Modal opened={modalOpened} onToggle={setModalOpened} aria-label={title}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', minWidth: '18rem' }}>
                    Содержимое Modal
                    <Button size="s" onClick={() => setModalOpened(false)}>
                        Закрыть
                    </Button>
                </div>
            </Modal>
        </Column>
    );
};

export const Modes: StoryObj = {
    name: 'Standalone и Managed',
    render: () => (
        <Scenario
            title="Два режима работы слоёв"
            description="Слева компоненты работают без провайдера. Справа то же дерево находится внутри OverlayProvider."
            steps={[
                'Откройте «Первый Popover», затем «Второй Popover».',
                'Standalone: оба окна могут остаться открытыми.',
                'Managed: второй Popover закрывает первый — срабатывает группа замещения.',
                'Откройте фоновый Popover и затем Modal.',
                'Standalone: Popover остаётся на фоне. Managed: открытие Modal закрывает фоновый Popover.',
            ]}
        >
            <div style={columnsStyle}>
                <ModesColumn title="Standalone: без OverlayProvider" />
                <OverlayProvider>
                    <ModesColumn title="Managed: внутри OverlayProvider" />
                </OverlayProvider>
            </div>
        </Scenario>
    ),
};

const StackColumn = ({ title, managed = false }: { title: string; managed?: boolean }) => (
    <Column title={title}>
        <div style={{ position: 'relative', width: '22rem', height: '14rem' }}>
            <Popover
                defaultOpened
                outsideClick={false}
                zIndex={5000}
                target={<Button>{managed ? 'Popover, открыт первым' : 'Popover, zIndex 5000'}</Button>}
            >
                <div style={{ width: '14rem', padding: '0.75rem' }}>
                    {managed
                        ? 'Popover открыт первым. В Managed его zIndex не применяется'
                        : 'Popover открыт первым и имеет больший zIndex'}
                </div>
            </Popover>
            <div style={{ position: 'absolute', left: '12rem', top: '6.5rem' }}>
                <Tooltip
                    trigger="hover"
                    placement="left"
                    zIndex={1}
                    target={<Button size="s">{managed ? 'Tooltip, открыт позже' : 'Tooltip, zIndex 1'}</Button>}
                >
                    {managed
                        ? 'Tooltip открыт позже. В Managed его zIndex не применяется'
                        : 'Tooltip открыт позже и имеет меньший zIndex'}
                </Tooltip>
            </div>
        </div>
    </Column>
);

export const Stack: StoryObj = {
    name: 'Порядок наложения',
    render: () => (
        <Scenario
            title="Стек слоёв и zIndex"
            description="Popover открыт заранее и пересекается с Tooltip, который открывается позже при наведении."
            steps={[
                'Наведите указатель на кнопку Tooltip, чтобы открыть подсказку поверх Popover.',
                'Standalone: порядок задают локальные zIndex, поэтому Popover с 5000 остаётся выше Tooltip с 1.',
                'Managed: локальный zIndex не применяется. Слой, открытый позже, оказывается выше в общем хосте.',
            ]}
        >
            <div style={columnsStyle}>
                <StackColumn title="Standalone: выше слой с большим zIndex" />
                <OverlayProvider>
                    <StackColumn managed title="Managed: выше слой, открытый позже" />
                </OverlayProvider>
            </div>
        </Scenario>
    ),
};

const CloseColumn = ({ title }: { title: string }) => {
    const [modalOpened, setModalOpened] = React.useState(false);

    return (
        <Column title={title}>
            <Button onClick={() => setModalOpened(true)}>Открыть Modal</Button>
            <Modal opened={modalOpened} onToggle={setModalOpened} aria-label={title}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', minWidth: '20rem' }}>
                    <span>Сначала откройте вложенный Popover, затем нажмите Escape или кликните по подложке.</span>
                    <Popover target={<Button size="s">Вложенный Popover</Button>}>
                        <PopoverBody title="Верхний слой">Этот Popover закрывается первым.</PopoverBody>
                    </Popover>
                    <Button size="s" onClick={() => setModalOpened(false)}>
                        Закрыть Modal
                    </Button>
                </div>
            </Modal>
        </Column>
    );
};

export const Close: StoryObj = {
    name: 'Закрытие по одному слою',
    render: () => (
        <Scenario
            title="Escape и клик снаружи"
            description="Одно действие закрывает один верхний подходящий слой. Следующее действие закрывает следующий слой."
            steps={[
                'Откройте Modal и внутри неё «Вложенный Popover».',
                'Нажмите Escape: в Managed закрывается только Popover, Modal остаётся.',
                'Нажмите Escape ещё раз: закрывается Modal.',
                'Повторите сценарий кликом по подложке Modal.',
                'Standalone: слои слушают события сами, поэтому одно действие может закрыть больше одного слоя.',
            ]}
        >
            <div style={columnsStyle}>
                <CloseColumn title="Standalone" />
                <OverlayProvider>
                    <CloseColumn title="Managed: одно действие — один слой" />
                </OverlayProvider>
            </div>
        </Scenario>
    ),
};

const NestedColumn = ({ title }: { title: string }) => (
    <Column title={title}>
        <div style={rowStyle}>
            <Popover outsideClick={false} target={<Button>Меню</Button>}>
                <PopoverBody title="Родительский Popover">
                    Вложенный слой не закрывает предка.
                    <Popover outsideClick={false} target={<Button size="s">Подменю</Button>}>
                        <PopoverBody title="Вложенный Popover">Escape сначала закрывает этот слой.</PopoverBody>
                    </Popover>
                </PopoverBody>
            </Popover>
            <Popover outsideClick={false} target={<Button view="secondary">Другой пункт меню</Button>}>
                <PopoverBody title="Соседний Popover">
                    В Managed открытие этого слоя закрывает предыдущее меню и его подменю.
                </PopoverBody>
            </Popover>
        </div>
    </Column>
);

export const Nested: StoryObj = {
    name: 'Вложенность и замещение',
    render: () => (
        <Scenario
            title="Цепочка владельцев и группа popover"
            description="Вложенный Popover получает владельца. Соседний Popover той же группы замещает предыдущую цепочку."
            steps={[
                'Откройте «Меню», затем «Подменю». Родительский слой остаётся открытым.',
                'Нажмите Escape: сначала закрывается подменю, затем меню.',
                'Снова откройте меню с подменю и нажмите «Другой пункт меню».',
                'Managed: предыдущее меню и его вложенный слой закрываются заменой.',
                'Standalone: соседний Popover предыдущую цепочку не закрывает.',
            ]}
        >
            <div style={columnsStyle}>
                <NestedColumn title="Standalone" />
                <OverlayProvider>
                    <NestedColumn title="Managed" />
                </OverlayProvider>
            </div>
        </Scenario>
    ),
};

const ModalFeaturesDemo = () => {
    const [modalOpened, setModalOpened] = React.useState(false);
    const [nestedModalOpened, setNestedModalOpened] = React.useState(false);
    const [lockedModalOpened, setLockedModalOpened] = React.useState(false);
    const [rejectClose, setRejectClose] = React.useState(false);
    const [lastReason, setLastReason] = React.useState('ещё не было');

    return (
        <Scenario
            title="Модальное окно в OverlayProvider"
            description="Modal изолирует фон, блокирует прокрутку и участвует в общем стеке закрытия."
            steps={[
                'Откройте фоновый Popover, затем Modal: Popover закроется.',
                'Пока Modal открыта, попробуйте нажать фоновую кнопку и прокрутить страницу.',
                'Откройте вложенную Modal: доступной остаётся верхняя.',
                'Внутри Modal включите «Отклонять Escape и клик по подложке»: окно останется открытым и покажет причину запроса.',
                'Откройте Modal с closeOnEsc=false: окно не закрывается, Escape не уходит фону.',
            ]}
        >
            <div style={rowStyle}>
                <Popover outsideClick={false} target={<Button view="secondary">Фоновый Popover</Button>}>
                    <PopoverBody title="Фоновый Popover">Открытие Modal закроет этот слой.</PopoverBody>
                </Popover>
                <Button onClick={() => setModalOpened(true)}>Открыть Modal</Button>
                <Button view="secondary" onClick={() => setLockedModalOpened(true)}>
                    Modal с closeOnEsc=false
                </Button>
            </div>

            <div style={cardStyle}>
                <strong>Фон</strong>
                <Button size="s">Фоновая кнопка</Button>
            </div>
            <div style={{ ...cardStyle, minHeight: '70vh' }}>
                <strong>Прокрутка страницы</strong>
                <p style={captionStyle}>Этот блок нужен, чтобы проверить lockScroll.</p>
            </div>

            <Modal
                opened={modalOpened}
                onToggle={setModalOpened}
                aria-label="Основная Modal"
                onCloseRequest={(reason) => {
                    setLastReason(reason);

                    if (rejectClose && (reason === 'escape' || reason === 'outside')) {
                        return false;
                    }
                }}
            >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', minWidth: '22rem' }}>
                    <strong>Основная Modal</strong>
                    <p style={captionStyle}>Если открыть вложенную Modal, эта станет недоступной до её закрытия.</p>
                    <label htmlFor="overlay-reject-close" style={rowStyle}>
                        <input
                            id="overlay-reject-close"
                            type="checkbox"
                            checked={rejectClose}
                            onChange={(event) => setRejectClose(event.target.checked)}
                        />
                        Отклонять Escape и клик по подложке
                    </label>
                    <p style={captionStyle}>Последний запрос закрытия: {lastReason}</p>
                    <Button size="s" onClick={() => setNestedModalOpened(true)}>
                        Открыть вложенную Modal
                    </Button>
                    <Button size="s" view="secondary" onClick={() => setModalOpened(false)}>
                        Закрыть
                    </Button>
                    <Modal opened={nestedModalOpened} onToggle={setNestedModalOpened} aria-label="Вложенная Modal">
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', minWidth: '18rem' }}>
                            <strong>Вложенная Modal</strong>
                            <Button size="s" onClick={() => setNestedModalOpened(false)}>
                                Закрыть вложенную
                            </Button>
                        </div>
                    </Modal>
                </div>
            </Modal>

            <Modal
                opened={lockedModalOpened}
                onToggle={setLockedModalOpened}
                closeOnEsc={false}
                aria-label="Modal без закрытия по Escape"
            >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', minWidth: '22rem' }}>
                    <strong>closeOnEsc=false</strong>
                    <p style={captionStyle}>Escape не закрывает это окно и не передаётся слоям ниже.</p>
                    <Button size="s" onClick={() => setLockedModalOpened(false)}>
                        Закрыть
                    </Button>
                </div>
            </Modal>
        </Scenario>
    );
};

export const ModalFeatures: StoryObj = {
    name: 'Модальное окно',
    render: () => (
        <OverlayProvider>
            <ModalFeaturesDemo />
        </OverlayProvider>
    ),
};

type MessagesProps = { position: ToastPosition };

const MessagesDemo = ({ position }: MessagesProps) => {
    const [modalOpened, setModalOpened] = React.useState(false);
    const toast = useDemoToast();
    const notification = useDemoNotification();

    const handleShowToast = () => {
        toast.show('Настройки сохранены', {
            id: 'overlay-messages-toast',
            position,
            appearance: 'coloredText',
            view: 'positive',
            contentBefore: <DoneCircleFill />,
        });
    };

    const handleShowNotification = () => {
        notification.show('Отчёт готов', {
            id: 'overlay-messages-notification',
            position,
            view: 'info',
            description: 'Файл доступен для просмотра',
            contentBefore: <InfoCircleFill />,
        });
    };

    return (
        <Scenario
            title="Toast и Notification"
            description="Toast и Notification появляются по центру одного края экрана. В настройке position можно выбрать верхний или нижний край."
            steps={[
                'Покажите Toast, затем Notification. Уведомление появится рядом с тостом, дальше от края экрана.',
                'Скройте Toast. Notification займёт освободившееся место у края экрана.',
                'Откройте Modal и нажмите Escape. Окно закроется, а сообщения останутся открытыми.',
            ]}
        >
            <div style={rowStyle}>
                <Button onClick={handleShowToast}>Показать Toast</Button>
                <Button view="secondary" onClick={handleShowNotification}>
                    Показать Notification
                </Button>
                <Button onClick={() => setModalOpened(true)}>Открыть Modal</Button>
            </div>
            <div style={rowStyle}>
                <Button view="clear" onClick={toast.hide}>
                    Скрыть Toast
                </Button>
                <Button view="clear" onClick={notification.hide}>
                    Скрыть Notification
                </Button>
            </div>

            <Modal opened={modalOpened} onToggle={setModalOpened} aria-label="Modal и сообщения">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', minWidth: '22rem' }}>
                    <strong>Modal открыта</strong>
                    <p style={captionStyle}>Сообщения остаются на экране и не получают inert.</p>
                    <Button size="s" onClick={() => setModalOpened(false)}>
                        Закрыть Modal
                    </Button>
                </div>
            </Modal>
        </Scenario>
    );
};

export const Messages: StoryObj<MessagesProps> = {
    name: 'Сообщения',
    args: { position: 'bottom' },
    argTypes: { position: { control: 'select', options: ['top', 'bottom'] } },
    render: (args) => (
        <OverlayProvider>
            <MessagesDemo {...args} />
        </OverlayProvider>
    ),
};
