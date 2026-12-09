import { Link } from '@inertiajs/react';

import type { Paginated } from '@/types';

function label(text: string): string {
    return text.replace('&laquo;', '←').replace('&raquo;', '→');
}

export default function Pagination<T>({ page }: { page: Paginated<T> }) {
    if (page.last_page <= 1) {
        return null;
    }

    return (
        <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
            <p className="text-zinc-600">
                Showing {page.from}–{page.to} of {page.total}
            </p>
            <div className="flex flex-wrap gap-1">
                {page.links.map((link, index) =>
                    link.url ? (
                        <Link
                            key={index}
                            href={link.url}
                            preserveScroll
                            aria-current={link.active ? 'page' : undefined}
                            className={
                                link.active
                                    ? 'min-w-9 rounded-md bg-teal-700 px-2.5 py-1.5 text-center text-white'
                                    : 'min-w-9 rounded-md px-2.5 py-1.5 text-center text-zinc-700 hover:bg-zinc-100'
                            }
                        >
                            {label(link.label)}
                        </Link>
                    ) : (
                        <span key={index} className="min-w-9 px-2.5 py-1.5 text-center text-zinc-400">
                            {label(link.label)}
                        </span>
                    ),
                )}
            </div>
        </nav>
    );
}
