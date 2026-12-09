import { usePage } from '@inertiajs/react';

import ListToolbar from '@/components/ListToolbar';
import Pagination from '@/components/Pagination';
import { ButtonLink, Card, EmptyRow, PageHeader, Table, Td, TextLink, Th } from '@/components/ui';
import AppLayout from '@/layouts/AppLayout';
import { formatCount } from '@/lib/format';
import type { Paginated, Supplier } from '@/types';

interface Props {
    suppliers: Paginated<Supplier & { products_count: number; purchase_orders_count: number }>;
    filters: { search: string };
}

export default function Index({ suppliers, filters }: Props) {
    const { can } = usePage().props.auth;
    const addButton = can.manage_catalog && <ButtonLink href="/suppliers/create">Add supplier</ButtonLink>;

    return (
        <AppLayout title="Suppliers">
            <PageHeader
                title="Suppliers"
                description="Who you buy from, and what you buy from them."
                actions={addButton}
            />

            <Card>
                <ListToolbar action="/suppliers" searchLabel="Search suppliers" search={filters.search} />
                <Table>
                    <thead>
                        <tr>
                            <Th sorted="ascending">Supplier</Th>
                            <Th className="hidden sm:table-cell">Contact</Th>
                            <Th align="right">Products</Th>
                            <Th align="right" className="hidden sm:table-cell">
                                Purchase orders
                            </Th>
                        </tr>
                    </thead>
                    <tbody>
                        {suppliers.data.map((supplier) => (
                            <tr key={supplier.id}>
                                <Td>
                                    <TextLink href={`/suppliers/${supplier.id}`}>{supplier.name}</TextLink>
                                </Td>
                                <Td className="hidden text-zinc-600 sm:table-cell">
                                    {supplier.contact_name}
                                    <div className="text-xs">
                                        {[supplier.email, supplier.phone].filter(Boolean).join(' · ')}
                                    </div>
                                </Td>
                                <Td align="right">{formatCount(supplier.products_count)}</Td>
                                <Td align="right" className="hidden sm:table-cell">
                                    {formatCount(supplier.purchase_orders_count)}
                                </Td>
                            </tr>
                        ))}
                        {suppliers.data.length === 0 &&
                            (filters.search ? (
                                <EmptyRow
                                    colSpan={4}
                                    title={`No suppliers match “${filters.search}”`}
                                    action={
                                        <ButtonLink href="/suppliers" variant="secondary">
                                            Clear all filters
                                        </ButtonLink>
                                    }
                                >
                                    Search by supplier name, contact name or email.
                                </EmptyRow>
                            ) : (
                                <EmptyRow colSpan={4} title="No suppliers yet" action={addButton}>
                                    Add the companies you buy from to link products and raise purchase orders.
                                </EmptyRow>
                            ))}
                    </tbody>
                </Table>
                <Pagination page={suppliers} noun="suppliers" />
            </Card>
        </AppLayout>
    );
}
