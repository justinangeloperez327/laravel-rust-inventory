import { Head, Link, router, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';

import { ConfirmHost } from '@/components/overlays';
import { Button, cx } from '@/components/ui';
import { roleLabels } from '@/lib/format';
import type { Abilities } from '@/types';

interface NavItem {
    label: string;
    href: string;
    can?: keyof Abilities;
}

const navigation: { heading?: string; items: NavItem[] }[] = [
    {
        items: [
            { label: 'Dashboard', href: '/' },
            { label: 'Products', href: '/products' },
            { label: 'Low stock', href: '/low-stock' },
        ],
    },
    {
        heading: 'Stock',
        items: [
            { label: 'Movements', href: '/stock-movements' },
            { label: 'Receive stock', href: '/stock-receipts/create' },
            { label: 'Issue stock', href: '/stock-issues/create' },
            { label: 'Transfer stock', href: '/stock-transfers/create' },
            { label: 'Adjust stock', href: '/stock-adjustments/create', can: 'adjust_stock' },
        ],
    },
    {
        heading: 'Purchasing',
        items: [{ label: 'Purchase orders', href: '/purchase-orders' }],
    },
    {
        heading: 'Setup',
        items: [
            { label: 'Categories', href: '/categories' },
            { label: 'Suppliers', href: '/suppliers' },
            { label: 'Locations', href: '/locations' },
            { label: 'Users', href: '/users', can: 'manage_users' },
        ],
    },
];

function isActive(current: string, href: string): boolean {
    const path = current.split(/[?#]/)[0];

    if (href === '/') {
        return path === '/';
    }

    if (href.endsWith('/create')) {
        return path === href;
    }

    return path === href || path.startsWith(`${href}/`);
}

interface Toast {
    id: number;
    kind: 'toast' | 'error';
    message: string;
}

function Toasts() {
    const { flash, props } = usePage();
    const [toasts, setToasts] = useState<Toast[]>([]);

    useEffect(() => {
        const incoming: Toast[] = [];

        if (typeof flash.toast === 'string') {
            incoming.push({ id: Date.now(), kind: 'toast', message: flash.toast });
        }

        if (typeof flash.error === 'string') {
            incoming.push({ id: Date.now() + 1, kind: 'error', message: flash.error });
        }

        if (props.status) {
            incoming.push({ id: Date.now() + 2, kind: 'error', message: props.status });
        }

        if (incoming.length > 0) {
            setToasts((current) => [...current, ...incoming]);
        }
    }, [flash, props.status]);

    useEffect(() => {
        const notice = toasts.find((toast) => toast.kind === 'toast');

        if (!notice) {
            return;
        }

        const timer = window.setTimeout(() => {
            setToasts((current) => current.filter((toast) => toast.id !== notice.id));
        }, 6000);

        return () => window.clearTimeout(timer);
    }, [toasts]);

    return (
        <div className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col items-end gap-2 sm:inset-x-auto sm:top-4 sm:right-4 sm:bottom-auto">
            <div aria-live="polite" className="contents">
                {toasts
                    .filter((toast) => toast.kind === 'toast')
                    .map((toast) => (
                        <ToastCard key={toast.id} toast={toast} onDismiss={dismiss} />
                    ))}
            </div>
            <div aria-live="assertive" className="contents">
                {toasts
                    .filter((toast) => toast.kind === 'error')
                    .map((toast) => (
                        <ToastCard key={toast.id} toast={toast} onDismiss={dismiss} />
                    ))}
            </div>
        </div>
    );

    function dismiss(id: number) {
        setToasts((current) => current.filter((toast) => toast.id !== id));
    }
}

function ToastCard({ toast, onDismiss }: { toast: Toast; onDismiss: (id: number) => void }) {
    return (
        <div
            className={cx(
                'pointer-events-auto flex w-full max-w-sm items-center gap-2 rounded-lg border bg-white py-2 pr-2 pl-4 text-sm shadow-md shadow-zinc-900/5',
                toast.kind === 'error' ? 'border-red-200 text-red-800' : 'border-zinc-200 text-zinc-800',
            )}
        >
            <p className="flex-1">{toast.message}</p>
            <Button variant="ghost" onClick={() => onDismiss(toast.id)}>
                Dismiss
            </Button>
        </div>
    );
}

function Navigation() {
    const { url, props } = usePage();
    const can = props.auth.can;

    return (
        <nav aria-label="Main" className="flex flex-col gap-6 px-4 py-4">
            {navigation.map((group, index) => {
                const items = group.items.filter((item) => !item.can || can[item.can]);

                if (items.length === 0) {
                    return null;
                }

                return (
                    <div key={index}>
                        {group.heading && (
                            <p className="mb-1 px-3 text-xs font-medium tracking-wide text-zinc-600 uppercase">
                                {group.heading}
                            </p>
                        )}
                        <ul className="flex flex-col gap-1">
                            {items.map((item) => {
                                const active = isActive(url, item.href);

                                return (
                                    <li key={item.href}>
                                        <Link
                                            href={item.href}
                                            aria-current={active ? 'page' : undefined}
                                            className={cx(
                                                'flex min-h-9 items-center rounded-md px-3 text-sm pointer-coarse:min-h-11',
                                                active
                                                    ? 'bg-teal-50 font-medium text-teal-900'
                                                    : 'text-zinc-700 hover:bg-zinc-100',
                                            )}
                                        >
                                            {item.label}
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                );
            })}
        </nav>
    );
}

function MobileMenu({ name }: { name: string }) {
    const dialog = useRef<HTMLDialogElement>(null);
    const trigger = useRef<HTMLButtonElement>(null);

    function close() {
        dialog.current?.close();
    }

    useEffect(() => router.on('navigate', close), []);

    return (
        <>
            <Button
                ref={trigger}
                variant="ghost"
                className="lg:hidden"
                aria-haspopup="dialog"
                onClick={() => dialog.current?.showModal()}
            >
                Menu
            </Button>
            <dialog
                ref={dialog}
                aria-label="Main menu"
                onClose={() => trigger.current?.focus()}
                onClick={(event) => event.target === event.currentTarget && close()}
                className="slide-over-left fixed inset-y-0 left-0 m-0 h-dvh max-h-dvh w-72 max-w-[85vw] border-r border-zinc-200 bg-white p-0 backdrop:bg-zinc-900/30"
            >
                <div className="flex items-center justify-between gap-2 border-b border-zinc-200 py-2 pr-2 pl-6">
                    <span className="text-base font-semibold">{name}</span>
                    <Button variant="ghost" onClick={close}>
                        Close
                    </Button>
                </div>
                <Navigation />
            </dialog>
        </>
    );
}

function useKeyboardShortcuts() {
    useEffect(() => {
        function onKeyDown(event: KeyboardEvent) {
            const target = event.target as HTMLElement;
            const typing = target.closest('input, textarea, select, [contenteditable="true"]');

            if (event.key === '/' && !typing && !event.metaKey && !event.ctrlKey) {
                const search = document.querySelector<HTMLInputElement>('input[data-search]');

                if (search) {
                    event.preventDefault();
                    search.focus();
                }
            }
        }

        document.addEventListener('keydown', onKeyDown);

        return () => document.removeEventListener('keydown', onKeyDown);
    }, []);

    // After a save is rejected, take the person to the first field that needs attention.
    useEffect(
        () =>
            router.on('error', () => {
                requestAnimationFrame(() => {
                    const field = document.querySelector<HTMLElement>('[aria-invalid="true"]');
                    field?.focus();
                    field?.scrollIntoView({ block: 'center' });
                });
            }),
        [],
    );
}

export default function AppLayout({ title, children }: { title: string; children: ReactNode }) {
    const { props } = usePage();
    const user = props.auth.user;

    useKeyboardShortcuts();

    return (
        <>
            <Head title={title} />
            <a
                href="#main"
                className="sr-only z-50 rounded-md bg-white px-4 py-2 focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
            >
                Skip to content
            </a>
            <div className="min-h-screen lg:grid lg:grid-cols-[15rem_1fr]">
                <aside className="hidden border-r border-zinc-200 bg-white lg:block">
                    <div className="sticky top-0 max-h-screen overflow-y-auto">
                        <div className="border-b border-zinc-200 px-8 py-4">
                            <Link href="/" className="text-base font-semibold tracking-tight">
                                {props.name}
                            </Link>
                        </div>
                        <Navigation />
                    </div>
                </aside>

                <div className="flex min-w-0 flex-col">
                    <header className="flex items-center justify-between gap-2 border-b border-zinc-200 bg-white px-2 py-2 sm:px-6">
                        <div className="flex items-center gap-2">
                            <MobileMenu name={props.name} />
                            <Link href="/" className="text-sm font-semibold lg:hidden">
                                {props.name}
                            </Link>
                        </div>
                        {user && (
                            <div className="flex items-center gap-1 text-sm">
                                <Link
                                    href="/profile/edit"
                                    className="flex min-h-9 items-center gap-2 rounded-md px-3 text-zinc-700 hover:bg-zinc-100 pointer-coarse:min-h-11"
                                >
                                    <span className="max-sm:hidden">{user.name}</span>
                                    <span className="text-xs text-zinc-600 max-sm:hidden">{roleLabels[user.role]}</span>
                                    <span className="whitespace-nowrap sm:hidden">Profile</span>
                                </Link>
                                <Link
                                    href="/logout"
                                    method="post"
                                    as="button"
                                    className="min-h-9 rounded-md px-3 whitespace-nowrap text-zinc-700 hover:bg-zinc-100 pointer-coarse:min-h-11"
                                >
                                    Log out
                                </Link>
                            </div>
                        )}
                    </header>
                    <main id="main" className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:py-8">
                        {children}
                    </main>
                </div>
            </div>
            <Toasts />
            <ConfirmHost />
        </>
    );
}
