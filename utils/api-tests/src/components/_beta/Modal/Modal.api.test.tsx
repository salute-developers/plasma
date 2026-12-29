import * as React from 'react';
import type { AriaRole, ComponentProps, CSSProperties, HTMLAttributes, ReactNode, RefObject } from 'react';
import { describe, it } from 'node:test';
import { expectTypeOf } from 'expect-type';
import { Modal, OverlayProvider, modalClasses, modalTokens, modalRuntimeProps } from '@salutejs/plasma-b2c/beta';
import type { ModalProps, OverlayCloseReason, OverlayCloseRequestHandler } from '@salutejs/plasma-b2c/beta';

type Props = ComponentProps<typeof Modal>;

describe('Beta Modal API', () => {
    it('Common', () => {
        expectTypeOf<Props['opened']>().toEqualTypeOf<boolean>();
        expectTypeOf<Props['onCloseRequest']>().toEqualTypeOf<OverlayCloseRequestHandler | undefined>();
        expectTypeOf<Props['closeOnOverlayClick']>().toEqualTypeOf<boolean | undefined>();
        expectTypeOf<Props['closeOnEsc']>().toEqualTypeOf<boolean | undefined>();
        expectTypeOf<Props['keepMounted']>().toEqualTypeOf<boolean | undefined>();
        expectTypeOf<Props['lockScroll']>().toEqualTypeOf<boolean | undefined>();
        expectTypeOf<Props['initialFocusRef']>().toEqualTypeOf<RefObject<HTMLElement | null> | undefined>();
        expectTypeOf<Props['focusAfterRef']>().toEqualTypeOf<RefObject<HTMLElement | null> | undefined>();
        expectTypeOf<Props['portal']>().toEqualTypeOf<string | RefObject<HTMLElement | null> | undefined>();
        expectTypeOf<Props['zIndex']>().toEqualTypeOf<number | undefined>();
        expectTypeOf<Props>().toExtend<ModalProps>();
        expectTypeOf<ModalProps>().toExtend<Props>();
        expectTypeOf<Props>().not.toHaveProperty('rootProps');
        // @ts-expect-error Visibility is required.
        void (<Modal />);
    });

    it('onToggle', () => {
        expectTypeOf<Props['onToggle']>().toEqualTypeOf<((isOpen: boolean) => void) | undefined>();
        void (
            <Modal
                opened
                onToggle={(isOpen) => {
                    expectTypeOf(isOpen).toEqualTypeOf<boolean>();
                }}
            />
        );

        const onNativeToggle: React.ReactEventHandler<HTMLDivElement> = () => {};
        // @ts-expect-error Modal visibility callbacks receive a boolean, not a native toggle event.
        void (<Modal opened onToggle={onNativeToggle} />);
    });

    it('Appearance presets and variations', () => {
        expectTypeOf<Props['appearance']>().toEqualTypeOf<'closeInner' | 'closeOuter' | 'closeNone' | undefined>();
        expectTypeOf<NonNullable<Props['size']>>().toExtend<string>();
        expectTypeOf<string>().not.toExtend<NonNullable<Props['size']>>();
        expectTypeOf<NonNullable<Props['view']>>().toExtend<string>();
        expectTypeOf<string>().not.toExtend<NonNullable<Props['view']>>();
        void (<Modal opened />);
        void (<Modal opened appearance="closeInner" size="m" view="default" />);
        void (<Modal opened appearance="closeOuter" />);
        void (<Modal opened appearance="closeNone" />);
        // @ts-expect-error Appearance is limited to the configured presets.
        void (<Modal opened appearance="default" />);
        // @ts-expect-error The configured size is m.
        void (<Modal opened size="xl" />);
        // @ts-expect-error The configured view is default.
        void (<Modal opened view="primary" />);
    });

    it('Close button layout', () => {
        expectTypeOf<Props['closePlacement']>().toEqualTypeOf<'before' | 'after' | undefined>();
        expectTypeOf<Props['closeAlign']>().toEqualTypeOf<'topAbsolute' | 'top' | 'center' | undefined>();
        expectTypeOf<Props>().not.toHaveProperty('closeButtonProps');
        expectTypeOf<Props>().not.toHaveProperty('closePosition');
        // @ts-expect-error Position is supplied through the configuration runtime channel.
        void (<Modal opened closePosition="inner" />);
    });

    it('Restricts close button layout by appearance', () => {
        void (<Modal opened closePlacement="after" closeAlign="topAbsolute" />);
        void (<Modal opened appearance="closeInner" closePlacement="before" closeAlign="topAbsolute" />);
        void (<Modal opened appearance="closeInner" closePlacement="after" closeAlign="top" />);
        void (<Modal opened appearance="closeInner" closeAlign="center" />);
        void (<Modal opened appearance="closeOuter" closePlacement="before" closeAlign="center" />);
        void (<Modal opened appearance="closeOuter" closePlacement="after" closeAlign="top" />);
        // @ts-expect-error Only the inner close button supports absolute positioning.
        void (<Modal opened appearance="closeOuter" closeAlign="topAbsolute" />);
        // @ts-expect-error There is no close button to position.
        void (<Modal opened appearance="closeNone" closePlacement="before" />);
        // @ts-expect-error There is no close button to align.
        void (<Modal opened appearance="closeNone" closeAlign="center" />);

        const layout = { closePlacement: 'after', closeAlign: 'topAbsolute' } as const;
        void (<Modal opened {...layout} />);
        // @ts-expect-error Spread props must match the selected appearance too.
        void (<Modal opened appearance="closeOuter" {...layout} />);
        // @ts-expect-error A hidden close button has no layout.
        void (<Modal opened appearance="closeNone" {...layout} />);
    });

    it('Close request handler', () => {
        expectTypeOf<Parameters<OverlayCloseRequestHandler>>().toEqualTypeOf<[OverlayCloseReason]>();
        expectTypeOf<ReturnType<OverlayCloseRequestHandler>>().toEqualTypeOf<boolean | void>();
        expectTypeOf<OverlayCloseReason>().toEqualTypeOf<
            'escape' | 'outside' | 'action' | 'replace' | 'owner-unmount'
        >();
        void (<Modal opened onCloseRequest={() => false} />);
        void (<Modal opened onCloseRequest={() => true} />);
        void (<Modal opened onCloseRequest={() => {}} />);
        // @ts-expect-error Close requests are synchronous.
        void (<Modal opened onCloseRequest={async () => false} />);
        // @ts-expect-error Returning a string does not accept or reject a close request.
        void (<Modal opened onCloseRequest={() => 'cancel'} />);
    });

    it('HTMLDivElement', () => {
        expectTypeOf<Props['id']>().toEqualTypeOf<string | undefined>();
        expectTypeOf<Props['children']>().toEqualTypeOf<ReactNode>();
        expectTypeOf<Props['className']>().toEqualTypeOf<string | undefined>();
        expectTypeOf<Props['style']>().toEqualTypeOf<CSSProperties | undefined>();
        expectTypeOf<Props['role']>().toEqualTypeOf<AriaRole | undefined>();
        expectTypeOf<Props['aria-label']>().toEqualTypeOf<string | undefined>();
        expectTypeOf<Props['aria-labelledby']>().toEqualTypeOf<string | undefined>();
        expectTypeOf<Props['aria-describedby']>().toEqualTypeOf<string | undefined>();
        expectTypeOf<Props['onClick']>().toEqualTypeOf<HTMLAttributes<HTMLDivElement>['onClick']>();
        expectTypeOf<Props['onFocus']>().toEqualTypeOf<HTMLAttributes<HTMLDivElement>['onFocus']>();
        expectTypeOf<Props['onBlur']>().toEqualTypeOf<HTMLAttributes<HTMLDivElement>['onBlur']>();
        expectTypeOf<Props['onKeyDown']>().toEqualTypeOf<HTMLAttributes<HTMLDivElement>['onKeyDown']>();
        expectTypeOf<Props['ref']>().toEqualTypeOf<React.RefAttributes<HTMLDivElement>['ref']>();
    });

    it('Style and runtime exports', () => {
        expectTypeOf(modalRuntimeProps.closePosition).toEqualTypeOf<string>();
        expectTypeOf(modalRuntimeProps).not.toHaveProperty('closePlacement');
        expectTypeOf(modalRuntimeProps).not.toHaveProperty('closeAlign');
        expectTypeOf(modalTokens.width).toEqualTypeOf<string>();
        expectTypeOf(modalTokens.backdropColor).toEqualTypeOf<string>();
        expectTypeOf(modalTokens.closeIconColor).toEqualTypeOf<string>();
        expectTypeOf(modalClasses.modalRoot).toEqualTypeOf<string>();
        expectTypeOf(modalClasses.modalOverlay).toEqualTypeOf<string>();
        expectTypeOf(modalClasses.modalCloseButton).toEqualTypeOf<string>();
    });

    it('Controlled use in Standalone and Managed', () => {
        () => {
            const [opened, setOpened] = React.useState(false);
            const ref = React.useRef<HTMLDivElement>(null);
            const initialFocusRef = React.useRef<HTMLInputElement>(null);
            const focusAfterRef = React.useRef<HTMLButtonElement>(null);
            const portal = React.useRef<HTMLDivElement>(null);
            const modal = (
                <Modal
                    ref={ref}
                    opened={opened}
                    onToggle={setOpened}
                    onCloseRequest={(reason) => {
                        expectTypeOf(reason).toEqualTypeOf<OverlayCloseReason>();
                        return reason !== 'escape';
                    }}
                    keepMounted
                    lockScroll
                    initialFocusRef={initialFocusRef}
                    focusAfterRef={focusAfterRef}
                    portal={portal}
                    zIndex={1200}
                    role="dialog"
                    aria-labelledby="modal-heading"
                    aria-describedby="modal-description"
                    style={{ width: '90%', maxWidth: 640 }}
                >
                    <h2 id="modal-heading">Settings</h2>
                    <p id="modal-description">Edit your profile</p>
                    <input ref={initialFocusRef} aria-label="Name" />
                </Modal>
            );
            return (
                <>
                    <div ref={portal} />
                    <button ref={focusAfterRef} type="button" onClick={() => setOpened(true)}>
                        Open
                    </button>
                    {modal}
                </>
            );
        };
        void (
            <OverlayProvider>
                <Modal opened role="alertdialog" aria-label="Delete project?" portal="modal-root">
                    This action cannot be undone.
                </Modal>
            </OverlayProvider>
        );
    });
});
