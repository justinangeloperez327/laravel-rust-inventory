import { router } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';

import { Button, cx } from '@/components/ui';

/**
 * Opens a native modal dialog, which traps focus and closes on Escape, and returns focus to whatever had it before.
 * Clicking the backdrop counts as Escape.
 */
function useModal(open: boolean, onClose: () => void, initialFocus?: React.RefObject<HTMLElement | null>) {
    const ref = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = ref.current;

        if (!dialog || !open) {
            return;
        }

        const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        dialog.showModal();
        initialFocus?.current?.focus();

        return () => {
            dialog.close();
            previous?.focus();
        };
    }, [open, initialFocus]);

    return {
        ref,
        onCancel: (event: React.SyntheticEvent) => {
            event.preventDefault();
            onClose();
        },
        onClick: (event: React.MouseEvent<HTMLDialogElement>) => {
            if (event.target === event.currentTarget) {
                onClose();
            }
        },
    };
}

export function SlideOver({
    open,
    onClose,
    title,
    description,
    children,
}: {
    open: boolean;
    onClose: () => void;
    title: string;
    description?: ReactNode;
    children: ReactNode;
}) {
    const modal = useModal(open, onClose);

    return (
        <dialog
            ref={modal.ref}
            onCancel={modal.onCancel}
            onClick={modal.onClick}
            aria-labelledby="slide-over-title"
            className="slide-over fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-dvh w-full max-w-md border-l border-zinc-200 bg-white p-0 text-zinc-900 backdrop:bg-zinc-900/30"
        >
            {open && (
                <div className="flex h-full flex-col">
                    <header className="flex items-start justify-between gap-4 border-b border-zinc-200 px-4 py-4">
                        <div>
                            <h2 id="slide-over-title" className="text-lg leading-tight font-semibold">
                                {title}
                            </h2>
                            {description && <p className="mt-1 text-sm text-zinc-600">{description}</p>}
                        </div>
                        <Button variant="ghost" onClick={onClose}>
                            Close
                        </Button>
                    </header>
                    <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
                </div>
            )}
        </dialog>
    );
}

interface ConfirmRequest {
    title: string;
    body?: ReactNode;
    confirmLabel: string;
    cancelLabel?: string;
    tone?: 'danger' | 'primary';
}

type Pending = ConfirmRequest & { resolve: (confirmed: boolean) => void };

let showConfirm: ((request: Pending) => void) | null = null;

/** Asks before something that can't be undone. Resolves `true` only when the named action is chosen. */
export function confirmAction(request: ConfirmRequest): Promise<boolean> {
    return new Promise((resolve) => {
        if (showConfirm) {
            showConfirm({ ...request, resolve });
        } else {
            resolve(window.confirm(request.title));
        }
    });
}

/** Rendered once by the layout; hosts every confirmation dialog. */
export function ConfirmHost() {
    const [pending, setPending] = useState<Pending | null>(null);
    const cancelRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        showConfirm = setPending;

        return () => {
            showConfirm = null;
        };
    }, []);

    function settle(confirmed: boolean) {
        pending?.resolve(confirmed);
        setPending(null);
    }

    const modal = useModal(pending !== null, () => settle(false), cancelRef);

    return (
        <dialog
            ref={modal.ref}
            onCancel={modal.onCancel}
            onClick={modal.onClick}
            role="alertdialog"
            aria-labelledby="confirm-title"
            aria-describedby="confirm-body"
            className="fade-in m-auto w-[calc(100%-2rem)] max-w-md rounded-lg border border-zinc-200 bg-white p-0 text-zinc-900 shadow-lg shadow-zinc-900/5 backdrop:bg-zinc-900/30"
        >
            {pending && (
                <div>
                    <div className="px-6 pt-6 pb-4">
                        <h2 id="confirm-title" className="text-lg leading-tight font-semibold">
                            {pending.title}
                        </h2>
                        {pending.body && (
                            <div id="confirm-body" className="mt-2 text-sm text-zinc-600">
                                {pending.body}
                            </div>
                        )}
                    </div>
                    <div className="flex flex-wrap justify-end gap-2 border-t border-zinc-200 bg-zinc-50 px-6 py-4">
                        <Button ref={cancelRef} variant="secondary" onClick={() => settle(false)}>
                            {pending.cancelLabel ?? 'Cancel'}
                        </Button>
                        <Button
                            variant={pending.tone === 'primary' ? 'primary' : 'danger'}
                            onClick={() => settle(true)}
                        >
                            {pending.confirmLabel}
                        </Button>
                    </div>
                </div>
            )}
        </dialog>
    );
}

/** A button that sends a request only after a named confirmation. */
export function ConfirmAction({
    href,
    method,
    variant = 'secondary',
    children,
    ...request
}: ConfirmRequest & {
    href: string;
    method: 'post' | 'delete';
    variant?: 'primary' | 'secondary' | 'danger';
    children: ReactNode;
}) {
    const [processing, setProcessing] = useState(false);

    async function run() {
        if (!(await confirmAction(request))) {
            return;
        }

        router.visit(href, {
            method,
            preserveScroll: true,
            onStart: () => setProcessing(true),
            onFinish: () => setProcessing(false),
        });
    }

    return (
        <Button variant={variant} onClick={run} disabled={processing} aria-busy={processing}>
            {children}
        </Button>
    );
}

/** Asks before leaving a page with unsaved changes, both for in-app links and for closing the tab. */
export function LeaveGuard({ dirty }: { dirty: boolean }) {
    useEffect(() => {
        if (!dirty) {
            return;
        }

        let leaving = false;

        const removeBefore = router.on('before', (event) => {
            const visit = event.detail.visit;

            if (leaving || visit.method !== 'get' || visit.prefetch) {
                return;
            }

            event.preventDefault();

            void confirmAction({
                title: 'Leave without saving?',
                body: "Your changes on this page haven't been saved yet.",
                confirmLabel: 'Discard changes',
                cancelLabel: 'Keep editing',
            }).then((confirmed) => {
                if (confirmed) {
                    leaving = true;
                    router.visit(visit.url.href);
                }
            });
        });

        function onBeforeUnload(event: BeforeUnloadEvent) {
            event.preventDefault();
        }

        window.addEventListener('beforeunload', onBeforeUnload);

        return () => {
            removeBefore();
            window.removeEventListener('beforeunload', onBeforeUnload);
        };
    }, [dirty]);

    return null;
}

type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

function controls(root: HTMLElement): Control[] {
    return [...root.querySelectorAll<Control>('input[name], select[name], textarea[name]')].filter(
        (control) => control.type !== 'password' && control.type !== 'hidden',
    );
}

function resetControl(control: Control) {
    if (control instanceof HTMLSelectElement) {
        for (const option of control.options) {
            option.selected = option.defaultSelected;
        }
    } else if (control instanceof HTMLInputElement && control.type === 'checkbox') {
        control.checked = control.defaultChecked;
    } else {
        control.value = control.defaultValue;
    }
}

/**
 * Keeps an unsaved copy of an uncontrolled form on this device, so a refresh or a closed tab loses nothing.
 * Wrap the fields in the returned `ref`; call `clear` once the form is saved.
 */
export function useFormDraft(key: string) {
    const ref = useRef<HTMLDivElement>(null);
    const [restoredAt, setRestoredAt] = useState<string | null>(null);
    const storageKey = `draft:${key}`;

    useEffect(() => {
        const root = ref.current;

        if (!root) {
            return;
        }

        const saved = readDraft<Record<string, string | boolean>>(storageKey);

        if (saved) {
            for (const control of controls(root)) {
                const value = saved.values[control.name];

                if (value === undefined) {
                    continue;
                }

                if (control instanceof HTMLInputElement && control.type === 'checkbox') {
                    control.checked = value === true;
                } else {
                    control.value = String(value);
                }
            }

            setRestoredAt(saved.savedAt);
        }

        function save() {
            const values: Record<string, string | boolean> = {};

            for (const control of controls(root!)) {
                values[control.name] =
                    control instanceof HTMLInputElement && control.type === 'checkbox'
                        ? control.checked
                        : control.value;
            }

            writeDraft(storageKey, values);
        }

        root.addEventListener('input', save);
        root.addEventListener('change', save);

        return () => {
            root.removeEventListener('input', save);
            root.removeEventListener('change', save);
        };
    }, [storageKey]);

    return {
        ref,
        restoredAt,
        clear: () => window.localStorage.removeItem(storageKey),
        discard: () => {
            window.localStorage.removeItem(storageKey);

            if (ref.current) {
                controls(ref.current).forEach(resetControl);
            }

            setRestoredAt(null);
        },
    };
}

export function readDraft<T>(storageKey: string): { savedAt: string; values: T } | null {
    try {
        const raw = window.localStorage.getItem(storageKey);
        return raw ? (JSON.parse(raw) as { savedAt: string; values: T }) : null;
    } catch {
        return null;
    }
}

export function writeDraft<T>(storageKey: string, values: T) {
    window.localStorage.setItem(storageKey, JSON.stringify({ savedAt: new Date().toISOString(), values }));
}

export function DraftNotice({ savedAt, onDiscard }: { savedAt: string | null; onDiscard: () => void }) {
    if (!savedAt) {
        return null;
    }

    async function discard() {
        const confirmed = await confirmAction({
            title: 'Discard your unsaved draft?',
            body: 'The form goes back to the last saved version.',
            confirmLabel: 'Discard draft',
            cancelLabel: 'Keep draft',
        });

        if (confirmed) {
            onDiscard();
        }
    }

    return (
        <div
            role="status"
            className={cx(
                'flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-900',
            )}
        >
            <span>
                Restored unsaved changes from{' '}
                {new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(
                    new Date(savedAt),
                )}
                .
            </span>
            <Button variant="ghost" onClick={discard}>
                Discard draft
            </Button>
        </div>
    );
}
