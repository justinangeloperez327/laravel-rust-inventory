import { usePage } from '@inertiajs/react';

import { ButtonLink, Card, EmptyRow, PageHeader, Table, Td, TextLink, Th } from '@/components/ui';
import AppLayout from '@/layouts/AppLayout';
import { formatCount } from '@/lib/format';
import type { Location } from '@/types';

export default function Index({ locations }: { locations: (Location & { units_on_hand: number })[] }) {
    const { can } = usePage().props.auth;

    return (
        <AppLayout title="Locations">
            <PageHeader
                title="Locations"
                description="Warehouses, stores and other places stock is kept."
                actions={can.manage_catalog && <ButtonLink href="/locations/create">Add location</ButtonLink>}
            />
            <Card>
                <Table>
                    <thead>
                        <tr>
                            <Th>Code</Th>
                            <Th>Name</Th>
                            <Th>Address</Th>
                            <Th align="right">Units on hand</Th>
                        </tr>
                    </thead>
                    <tbody>
                        {locations.map((location) => (
                            <tr key={location.id}>
                                <Td className="font-mono text-xs">{location.code}</Td>
                                <Td>
                                    <TextLink href={`/locations/${location.id}`}>{location.name}</TextLink>
                                </Td>
                                <Td className="text-zinc-600">{location.address}</Td>
                                <Td align="right">{formatCount(location.units_on_hand)}</Td>
                            </tr>
                        ))}
                        {locations.length === 0 && (
                            <EmptyRow colSpan={4}>Add a location before receiving stock.</EmptyRow>
                        )}
                    </tbody>
                </Table>
            </Card>
        </AppLayout>
    );
}
