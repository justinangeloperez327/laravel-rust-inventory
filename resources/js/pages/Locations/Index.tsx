import { Form, usePage } from '@inertiajs/react';
import { useState } from 'react';

import { LocationFields } from '@/components/CatalogFields';
import { SlideOver } from '@/components/overlays';
import { ListFooter } from '@/components/Pagination';
import { Button, Card, EmptyRow, FormActions, PageHeader, Table, Td, TextField, TextLink, Th } from '@/components/ui';
import AppLayout from '@/layouts/AppLayout';
import { formatCount } from '@/lib/format';
import type { Location } from '@/types';

export default function Index({ locations }: { locations: (Location & { units_on_hand: number })[] }) {
    const { can } = usePage().props.auth;
    const [adding, setAdding] = useState(false);
    const [search, setSearch] = useState('');
    const term = search.trim().toLowerCase();
    const shown = locations.filter((location) =>
        [location.code, location.name, location.address ?? ''].some((value) => value.toLowerCase().includes(term)),
    );
    const addButton = can.manage_catalog && <Button onClick={() => setAdding(true)}>Add location</Button>;

    return (
        <AppLayout title="Locations">
            <PageHeader
                title="Locations"
                description="Warehouses, stores and other places stock is kept."
                actions={addButton}
            />
            <Card>
                <div className="border-b border-zinc-200 p-4">
                    <TextField
                        label="Search locations"
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        data-search
                        className="w-full sm:w-80"
                    />
                </div>
                <Table>
                    <thead>
                        <tr>
                            <Th>Code</Th>
                            <Th sorted="ascending">Name</Th>
                            <Th className="hidden sm:table-cell">Address</Th>
                            <Th align="right">Units on hand</Th>
                        </tr>
                    </thead>
                    <tbody>
                        {shown.map((location) => (
                            <tr key={location.id}>
                                <Td className="font-mono text-xs whitespace-nowrap">{location.code}</Td>
                                <Td>
                                    <TextLink href={`/locations/${location.id}`}>{location.name}</TextLink>
                                </Td>
                                <Td className="hidden text-zinc-600 sm:table-cell">{location.address}</Td>
                                <Td align="right">{formatCount(location.units_on_hand)}</Td>
                            </tr>
                        ))}
                        {locations.length === 0 && (
                            <EmptyRow colSpan={4} title="No locations yet" action={addButton}>
                                Add a warehouse, store or van before receiving stock, so every unit has a place.
                            </EmptyRow>
                        )}
                        {locations.length > 0 && shown.length === 0 && (
                            <EmptyRow
                                colSpan={4}
                                title={`No locations match “${search}”`}
                                action={
                                    <Button variant="secondary" onClick={() => setSearch('')}>
                                        Clear all filters
                                    </Button>
                                }
                            >
                                Search by code, name or address.
                            </EmptyRow>
                        )}
                    </tbody>
                </Table>
                <ListFooter shown={shown.length} total={locations.length} noun="locations" />
            </Card>

            <SlideOver open={adding} onClose={() => setAdding(false)} title="Add location">
                {adding && (
                    <Form action="/locations" method="post" noValidate onSuccess={() => setAdding(false)}>
                        {({ errors, processing }) => (
                            <>
                                <LocationFields errors={errors} />
                                <FormActions>
                                    <Button type="submit" disabled={processing} aria-busy={processing}>
                                        {processing ? 'Saving…' : 'Add location'}
                                    </Button>
                                    <Button variant="ghost" onClick={() => setAdding(false)}>
                                        Cancel
                                    </Button>
                                </FormActions>
                            </>
                        )}
                    </Form>
                )}
            </SlideOver>
        </AppLayout>
    );
}
