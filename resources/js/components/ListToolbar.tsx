import { Form, Link } from '@inertiajs/react';
import type { KeyboardEvent } from 'react';
import { useId, useState } from 'react';

import { Button, DownloadLink, SelectField, TextField } from '@/components/ui';

export interface Filter {
    name: string;
    label: string;
    value: string | number | null;
    options: { value: string | number; label: string }[];
    /** The option meaning "no filter", e.g. "All suppliers". */
    anyLabel: string;
    /** A value that counts as unfiltered even though it is sent, like the products list's `active` status. */
    defaultValue?: string;
}

interface Props {
    action: string;
    searchLabel: string;
    search: string;
    filters?: Filter[];
    exportHref?: string;
}

function isActive(filter: Filter): boolean {
    return filter.value !== null && filter.value !== '' && String(filter.value) !== filter.defaultValue;
}

function hrefWithout(action: string, search: string, filters: Filter[], removed?: string): string {
    const query = new URLSearchParams();

    if (search && removed !== 'search') {
        query.set('search', search);
    }

    for (const filter of filters) {
        if (filter.name !== removed && isActive(filter)) {
            query.set(filter.name, String(filter.value));
        }
    }

    const string = query.toString();

    return string ? `${action}?${string}` : action;
}

/** The List pattern's toolbar: search, one Filters panel, export, and the active filters as removable chips. */
export default function ListToolbar({ action, searchLabel, search, filters = [], exportHref }: Props) {
    const active = filters.filter(isActive);
    const [open, setOpen] = useState(false);
    const panelId = useId();

    function closeOnEscape(event: KeyboardEvent) {
        if (event.key === 'Escape') {
            setOpen(false);
        }
    }

    return (
        <Form action={action} method="get" noValidate className="border-b border-zinc-200 p-4">
            <div className="flex flex-wrap items-end gap-2">
                <TextField
                    label={searchLabel}
                    name="search"
                    type="search"
                    defaultValue={search}
                    data-search
                    className="w-full sm:w-80"
                />
                <Button type="submit" variant="secondary">
                    Search
                </Button>
                {filters.length > 0 && (
                    <Button
                        variant="secondary"
                        aria-expanded={open}
                        aria-controls={panelId}
                        onClick={() => setOpen(!open)}
                    >
                        {active.length > 0 ? `Filters (${active.length})` : 'Filters'}
                    </Button>
                )}
                {exportHref && (
                    <div className="sm:ml-auto">
                        <DownloadLink href={exportHref}>Export CSV</DownloadLink>
                    </div>
                )}
            </div>

            {filters.length > 0 && (
                <div
                    id={panelId}
                    hidden={!open}
                    onKeyDown={closeOnEscape}
                    className="mt-4 rounded-md border border-zinc-200 bg-zinc-50 p-4"
                >
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {filters.map((filter) => (
                            <SelectField
                                key={filter.name}
                                label={filter.label}
                                name={filter.name}
                                defaultValue={filter.value ?? filter.defaultValue ?? ''}
                            >
                                {filter.defaultValue === undefined && <option value="">{filter.anyLabel}</option>}
                                {filter.options.map((option) => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </SelectField>
                        ))}
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                        <Button type="submit">Apply filters</Button>
                        <Button variant="ghost" onClick={() => setOpen(false)}>
                            Close
                        </Button>
                    </div>
                </div>
            )}

            {(active.length > 0 || search) && (
                <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                    <span className="text-zinc-600">Showing</span>
                    {search && (
                        <Chip
                            label={`“${search}”`}
                            href={hrefWithout(action, search, filters, 'search')}
                            removeLabel={`Remove search ${search}`}
                        />
                    )}
                    {active.map((filter) => {
                        const option = filter.options.find(
                            (candidate) => String(candidate.value) === String(filter.value),
                        );
                        const label = `${filter.label}: ${option?.label ?? filter.value}`;

                        return (
                            <Chip
                                key={filter.name}
                                label={label}
                                href={hrefWithout(action, search, filters, filter.name)}
                                removeLabel={`Remove filter ${label}`}
                            />
                        );
                    })}
                    <Link
                        href={action}
                        className="inline-flex min-h-9 items-center px-2 font-medium text-teal-800 hover:underline pointer-coarse:min-h-11"
                    >
                        Clear all
                    </Link>
                </div>
            )}
        </Form>
    );
}

function Chip({ label, href, removeLabel }: { label: string; href: string; removeLabel: string }) {
    return (
        <Link
            href={href}
            aria-label={removeLabel}
            className="inline-flex min-h-9 items-center gap-2 rounded-md border border-zinc-300 bg-white px-3 text-zinc-800 hover:bg-zinc-50 pointer-coarse:min-h-11"
        >
            {label}
            <span aria-hidden="true" className="text-zinc-500">
                ×
            </span>
        </Link>
    );
}
