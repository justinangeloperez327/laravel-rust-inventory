import { Head, Link, router, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';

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
    const path = current.split('?')[0];

    if (href === '/') {
        return path === '/';
    }

    const base = href.replace(/\/create$/, '');

    return path === base || path.startsWith(`${base}/`);
}

interface Toast {
    id: number;
    kind: 'toast' | 'error';
    message: string;
}

function Toasts() {
    const { flash } = usePage();
    const [toasts, setToasts] = useState<Toast[]>([]);

    useEffect(() => {
        const incoming: Toast[] = [];

        if (typeof flash.toast === 'string') {
            incoming.push({ id: Date.now(), kind: 'toast', message: flash.toast });
        }

        if (typeof flash.error === 'string') {
            incoming.push({ id: Date.now() + 1, kind: 'error', message: flash.error });
        }

        if (incoming.length > 0) {
            setToasts((current) => [...current, ...incoming]);
        }
    }, [flash]);

    useEffect(() => {
        const notices = toasts.filter((toast) => toast.kind === 'toast');

        if (notices.length === 0) {
            return;
        }

        const timer = window.setTimeout(() => {
            setToasts((current) => current.filter((toast) => toast.id !== notices[0].id));
        }, 5000);

        return () => window.clearTimeout(timer);
    }, [toasts]);

    return (
        <div
            aria-live="polite"
            className="pointer-events-none fixed inset-x-4 top-4 z-50 flex flex-col items-end gap-2 sm:inset-x-auto sm:right-4"
        >
            {toasts.map((toast) => (
                <div
                    key={toast.id}
                    role={toast.kind === 'error' ? 'alert' : 'status'}
                    className={
                        toast.kind === 'error'
                            ? 'pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-lg border border-red-200 bg-white px-4 py-3 text-sm text-red-800 shadow-sm'
                            : 'pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-lg border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-800 shadow-sm'
                    }
                >
                    <p className="flex-1">{toast.message}</p>
                    <button
                        type="button"
                        aria-label="Dismiss"
                        className="-m-1 rounded p-1 text-zinc-500 hover:text-zinc-800"
                        onClick={() => setToasts((current) => current.filter((item) => item.id !== toast.id))}
                    >
                        ✕
                    </button>
                </div>
            ))}
        </div>
    );
}

function Navigation({ onNavigate }: { onNavigate?: () => void }) {
    const { url, props } = usePage();
    const can = props.auth.can;

    return (
        <nav aria-label="Main" className="flex flex-col gap-5 px-3 py-4">
            {navigation.map((group, index) => {
                const items = group.items.filter((item) => !item.can || can[item.can]);

                if (items.length === 0) {
                    return null;
                }

                return (
                    <div key={index}>
                        {group.heading && (
                            <p className="mb-1 px-3 text-xs font-medium tracking-wide text-zinc-500 uppercase">
                                {group.heading}
                            </p>
                        )}
                        <ul className="flex flex-col gap-0.5">
                            {items.map((item) => {
                                const active = isActive(url, item.href);

                                return (
                                    <li key={item.href}>
                                        <Link
                                            href={item.href}
                                            onClick={onNavigate}
                                            aria-current={active ? 'page' : undefined}
                                            className={
                                                active
                                                    ? 'block rounded-md bg-teal-50 px-3 py-2 text-sm font-medium text-teal-900'
                                                    : 'block rounded-md px-3 py-2 text-sm text-zinc-700 hover:bg-zinc-100'
                                            }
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

export default function AppLayout({ title, children }: { title: string; children: ReactNode }) {
    const { props } = usePage();
    const user = props.auth.user;
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => router.on('navigate', () => setMenuOpen(false)), []);

    return (
        <>
            <Head title={title} />
            <div className="min-h-screen lg:grid lg:grid-cols-[15rem_1fr]">
                <aside className="hidden border-r border-zinc-200 bg-white lg:flex lg:flex-col">
                    <div className="border-b border-zinc-200 px-6 py-4">
                        <Link href="/" className="text-base font-semibold tracking-tight">
                            {props.name}
                        </Link>
                    </div>
                    <div className="flex-1 overflow-y-auto">
                        <Navigation />
                    </div>
                </aside>

                {menuOpen && (
                    <div className="fixed inset-0 z-40 lg:hidden">
                        <button
                            type="button"
                            aria-label="Close menu"
                            className="absolute inset-0 bg-zinc-900/30"
                            onClick={() => setMenuOpen(false)}
                        />
                        <div className="absolute inset-y-0 left-0 w-72 max-w-[85vw] overflow-y-auto bg-white shadow-lg">
                            <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4">
                                <span className="text-base font-semibold">{props.name}</span>
                                <button
                                    type="button"
                                    aria-label="Close menu"
                                    className="rounded p-2 text-zinc-600 hover:bg-zinc-100"
                                    onClick={() => setMenuOpen(false)}
                                >
                                    ✕
                                </button>
                            </div>
                            <Navigation onNavigate={() => setMenuOpen(false)} />
                        </div>
                    </div>
                )}

                <div className="flex min-w-0 flex-col">
                    <header className="flex items-center justify-between gap-4 border-b border-zinc-200 bg-white px-4 py-3 sm:px-6">
                        <button
                            type="button"
                            className="inline-flex min-h-10 items-center gap-2 rounded-md px-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 lg:hidden"
                            aria-expanded={menuOpen}
                            onClick={() => setMenuOpen(true)}
                        >
                            <span aria-hidden="true">☰</span> Menu
                        </button>
                        <div className="hidden lg:block" />
                        {user && (
                            <div className="flex items-center gap-1 text-sm">
                                <Link
                                    href="/profile/edit"
                                    className="rounded-md px-3 py-2 text-zinc-700 hover:bg-zinc-100"
                                >
                                    {user.name}
                                    <span className="ml-2 text-xs text-zinc-500">{roleLabels[user.role]}</span>
                                </Link>
                                <Link
                                    href="/logout"
                                    method="post"
                                    as="button"
                                    className="rounded-md px-3 py-2 text-zinc-700 hover:bg-zinc-100"
                                >
                                    Log out
                                </Link>
                            </div>
                        )}
                    </header>
                    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:py-8">{children}</main>
                </div>
            </div>
            <Toasts />
        </>
    );
}
