import * as React from 'react';
import type { AriaRole, ComponentProps, CSSProperties, HTMLAttributes, ReactNode, RefObject } from 'react';
import { describe, it } from 'node:test';
import { expectTypeOf } from 'expect-type';
import { Modal, OverlayProvider, modalClasses, modalTokens } from '@salutejs/plasma-new-hope/beta';
import type { ModalProps, OverlayCloseReason, OverlayCloseRequestHandler } from '@salutejs/plasma-new-hope/beta';

type Props = ComponentProps<typeof Modal>;
type CloseButtonProps = NonNullable<Props['closeButtonProps']>;

describe('Beta Modal API', () => {
    it('Common', () => {
        expectTypeOf<Props['opened']>().toEqualTypeOf<boolean>();
        expectTypeOf<Props['onToggle']>().toEqualTypeOf<((isOpen: boolean) => void) | undefined>();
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

    it('Supports the three close button configurations', () => {
        expectTypeOf<Props['appearance']>().toEqualTypeOf<'closeInner' | 'closeOuter' | 'closeNone' | undefined>();
        expectTypeOf<Props['closePlacement']>().toEqualTypeOf<'before' | 'after' | undefined>();
        expectTypeOf<Props['closeAlign']>().toEqualTypeOf<'topAbsolute' | 'top' | 'center' | undefined>();
        expectTypeOf<Props>({ opened: true });
        expectTypeOf<Props>({ opened: true, closePlacement: 'after', closeAlign: 'topAbsolute' });
        expectTypeOf<Props>({ opened: true, appearance: 'closeInner', closePlacement: 'before', closeAlign: 'top' });
        expectTypeOf<Props>({ opened: true, appearance: 'closeInner', closePlacement: 'after', closeAlign: 'center' });
        expectTypeOf<Props>({ opened: true, appearance: 'closeInner', closeAlign: 'topAbsolute' });
        expectTypeOf<Props>({ opened: true, appearance: 'closeOuter', closePlacement: 'before', closeAlign: 'top' });
        expectTypeOf<Props>({ opened: true, appearance: 'closeOuter', closePlacement: 'after', closeAlign: 'center' });
        expectTypeOf<Props>({ opened: true, appearance: 'closeNone' });
        void (<Modal opened appearance="closeInner" closePlacement="after" closeAlign="topAbsolute" />);
        void (<Modal opened appearance="closeOuter" closePlacement="before" closeAlign="center" />);
        void (<Modal opened appearance="closeNone" />);
    });

    it('Rejects unsupported close button combinations', () => {
        // @ts-expect-error topAbsolute is only available for the inner close button.
        expectTypeOf<Props>({ opened: true, appearance: 'closeOuter', closeAlign: 'topAbsolute' });
        // @ts-expect-error closeNone does not have a close button to position.
        expectTypeOf<Props>({ opened: true, appearance: 'closeNone', closePlacement: 'before' });
        // @ts-expect-error closeNone does not have a close button to align.
        expectTypeOf<Props>({ opened: true, appearance: 'closeNone', closeAlign: 'top' });
        // @ts-expect-error Appearance is a fixed union.
        void (<Modal opened appearance="default" />);
        // @ts-expect-error Placement uses logical before/after values.
        void (<Modal opened closePlacement="left" />);
        // @ts-expect-error Alignment is a fixed union.
        void (<Modal opened closeAlign="bottom" />);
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

    it('Close button attributes', () => {
        expectTypeOf<Props['closeButtonProps']>().toEqualTypeOf<CloseButtonProps | undefined>();
        expectTypeOf<CloseButtonProps['aria-label']>().toEqualTypeOf<string | undefined>();
        expectTypeOf<CloseButtonProps['disabled']>().toEqualTypeOf<boolean | undefined>();
        expectTypeOf<CloseButtonProps['className']>().toEqualTypeOf<string | undefined>();
        expectTypeOf<CloseButtonProps['style']>().toEqualTypeOf<CSSProperties | undefined>();
        expectTypeOf<CloseButtonProps['onClick']>().toEqualTypeOf<
            React.MouseEventHandler<HTMLButtonElement> | undefined
        >();
        expectTypeOf<CloseButtonProps>().not.toHaveProperty('children');
        expectTypeOf<CloseButtonProps>().not.toHaveProperty('dangerouslySetInnerHTML');
        expectTypeOf<CloseButtonProps>().not.toHaveProperty('type');
        void (
            <Modal
                opened
                closeButtonProps={{
                    'aria-label': 'Close dialog',
                    title: 'Close',
                    disabled: false,
                    className: 'close-button',
                    style: { color: 'red' },
                    onClick: (event) => {
                        expectTypeOf(event.currentTarget).toEqualTypeOf<EventTarget & HTMLButtonElement>();
                        event.preventDefault();
                    },
                }}
            />
        );
        // @ts-expect-error The built-in button always uses type="button".
        void (<Modal opened closeButtonProps={{ type: 'submit' }} />);
        // @ts-expect-error The close icon is rendered by Modal.
        void (<Modal opened closeButtonProps={{ children: 'Close' }} />);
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

    it('Style exports', () => {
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
