import { Form, usePage } from '@inertiajs/react';

import Pagination from '@/components/Pagination';
import { Button, ButtonLink, Card, EmptyRow, PageHeader, Table, Td, TextField, TextLink, Th } from '@/components/ui';
import AppLayout from '@/layouts/AppLayout';
import { formatCount } from '@/lib/format';
import type { Paginated, Supplier } from '@/types';

interface Props {
    suppliers: Paginated<Supplier & { products_count: number; purchase_orders_count: number }>;
    filters: { search: string };
}

export default function Index({ suppliers, filters }: Props) {
    const { can } = usePage().props.auth;

    return (
        <AppLayout title="Suppliers">
            <PageHeader
                title="Suppliers"
                description="Who you buy from."
                actions={can.manage_catalog && <ButtonLink href="/suppliers/create">Add supplier</ButtonLink>}
            />

            <Card>
                <Form
                    action="/suppliers"
                    method="get"
                    className="flex flex-wrap items-end gap-3 border-b border-zinc-200 p-4"
                >
                    <TextField
                        label="Search"
                        name="search"
                        defaultValue={filters.search}
                        placeholder="Name, contact or email"
                        className="w-full sm:w-72"
                    />
                    <Button type="submit" variant="secondary">
                        Search
                    </Button>
                </Form>
                <Table>
                    <thead>
                        <tr>
                            <Th>Supplier</Th>
                            <Th>Contact</Th>
                            <Th align="right">Products</Th>
                            <Th align="right">Purchase orders</Th>
                        </tr>
                    </thead>
                    <tbody>
                        {suppliers.data.map((supplier) => (
                            <tr key={supplier.id}>
                                <Td>
                                    <TextLink href={`/suppliers/${supplier.id}`}>{supplier.name}</TextLink>
                                </Td>
                                <Td className="text-zinc-600">
                                    {supplier.contact_name}
                                    <div className="text-xs">
                                        {[supplier.email, supplier.phone].filter(Boolean).join(' · ')}
                                    </div>
                                </Td>
                                <Td align="right">{formatCount(supplier.products_count)}</Td>
                                <Td align="right">{formatCount(supplier.purchase_orders_count)}</Td>
                            </tr>
                        ))}
                        {suppliers.data.length === 0 && (
                            <EmptyRow colSpan={4}>
                                {filters.search ? `No suppliers match “${filters.search}”.` : 'No suppliers yet.'}
                            </EmptyRow>
                        )}
                    </tbody>
                </Table>
                <Pagination page={suppliers} />
            </Card>
        </AppLayout>
    );
}
