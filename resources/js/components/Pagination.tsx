import { Link } from '@inertiajs/react';

import { cx } from '@/components/ui';
import type { Paginated } from '@/types';

function label(text: string): string {
    return text.replace('&laquo; ', '← ').replace(' &raquo;', ' →');
}

const item =
    'inline-flex min-h-9 min-w-9 items-center justify-center rounded-md px-3 pointer-coarse:min-h-11 pointer-coarse:min-w-11';

/** Always rendered, so the reader knows they are seeing everything. */
export default function Pagination<T>({ page, noun }: { page: Paginated<T>; noun: string }) {
    return (
        <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
            <p className="text-zinc-600">
                {page.total === 0 ? `No ${noun}` : `Showing ${page.from}–${page.to} of ${page.total} ${noun}`}
            </p>
            <div className="flex flex-wrap gap-1">
                {page.links.map((link, index) =>
                    link.url && !link.active ? (
                        <Link
                            key={index}
                            href={link.url}
                            preserveScroll
                            className={cx(item, 'text-zinc-700 hover:bg-zinc-100')}
                        >
                            {label(link.label)}
                        </Link>
                    ) : (
                        <span
                            key={index}
                            aria-current={link.active ? 'page' : undefined}
                            aria-disabled={link.active ? undefined : true}
                            className={cx(item, link.active ? 'bg-teal-700 font-medium text-white' : 'text-zinc-500')}
                        >
                            {label(link.label)}
                        </span>
                    ),
                )}
            </div>
        </nav>
    );
}

/** The footer for short lists that load in full. */
export function ListFooter({ shown, total, noun }: { shown: number; total: number; noun: string }) {
    return (
        <p className="px-4 py-3 text-sm text-zinc-600">
            {total === 0
                ? `No ${noun}`
                : shown === total
                  ? `Showing all ${total} ${noun}`
                  : `Showing ${shown} of ${total} ${noun}`}
        </p>
    );
}
