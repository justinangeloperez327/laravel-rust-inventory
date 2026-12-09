import { Form, usePage } from '@inertiajs/react';

import { StatusBadge } from '@/components/MovementBadge';
import Pagination from '@/components/Pagination';
import { Button, ButtonLink, Card, EmptyRow, PageHeader, SelectField, Table, Td, TextLink, Th } from '@/components/ui';
import AppLayout from '@/layouts/AppLayout';
import { formatDate, formatMoney, statusLabels } from '@/lib/format';
import type { Location, Paginated, PurchaseOrder, PurchaseOrderStatus, Supplier } from '@/types';

type Row = PurchaseOrder & { supplier: Supplier; location: Location; number: string; total: string };

interface Props {
    purchase_orders: Paginated<Row>;
    filters: { status: PurchaseOrderStatus | null; supplier_id: number | null };
    suppliers: Supplier[];
}

export default function Index({ purchase_orders, filters, suppliers }: Props) {
    const { can } = usePage().props.auth;

    return (
        <AppLayout title="Purchase orders">
            <PageHeader
                title="Purchase orders"
                description="Order from suppliers, then receive deliveries into stock."
                actions={
                    can.manage_purchasing && (
                        <>
                            <ButtonLink href="/low-stock" variant="secondary">
                                Reorder low stock
                            </ButtonLink>
                            <ButtonLink href="/purchase-orders/create">New purchase order</ButtonLink>
                        </>
                    )
                }
            />
            <Card>
                <Form
                    action="/purchase-orders"
                    method="get"
                    className="grid grid-cols-1 items-end gap-3 border-b border-zinc-200 p-4 sm:grid-cols-[1fr_1fr_auto] lg:max-w-3xl"
                >
                    <SelectField label="Status" name="status" defaultValue={filters.status ?? ''}>
                        <option value="">Any status</option>
                        {(Object.keys(statusLabels) as PurchaseOrderStatus[]).map((status) => (
                            <option key={status} value={status}>
                                {statusLabels[status]}
                            </option>
                        ))}
                    </SelectField>
                    <SelectField label="Supplier" name="supplier_id" defaultValue={filters.supplier_id ?? ''}>
                        <option value="">All suppliers</option>
                        {suppliers.map((supplier) => (
                            <option key={supplier.id} value={supplier.id}>
                                {supplier.name}
                            </option>
                        ))}
                    </SelectField>
                    <Button type="submit" variant="secondary">
                        Filter
                    </Button>
                </Form>
                <Table>
                    <thead>
                        <tr>
                            <Th>Order</Th>
                            <Th>Supplier</Th>
                            <Th>Status</Th>
                            <Th>Deliver to</Th>
                            <Th>Expected</Th>
                            <Th align="right">Total</Th>
                        </tr>
                    </thead>
                    <tbody>
                        {purchase_orders.data.map((order) => (
                            <tr key={order.id}>
                                <Td>
                                    <TextLink href={`/purchase-orders/${order.id}`}>{order.number}</TextLink>
                                    <div className="text-xs text-zinc-500">{formatDate(order.created_at)}</div>
                                </Td>
                                <Td>{order.supplier.name}</Td>
                                <Td>
                                    <StatusBadge status={order.status} />
                                </Td>
                                <Td className="text-zinc-600">{order.location.name}</Td>
                                <Td className="text-zinc-600">
                                    {order.expected_on ? formatDate(order.expected_on) : '—'}
                                </Td>
                                <Td align="right">{formatMoney(order.total)}</Td>
                            </tr>
                        ))}
                        {purchase_orders.data.length === 0 && (
                            <EmptyRow colSpan={6}>
                                {filters.status || filters.supplier_id
                                    ? 'No purchase orders match these filters.'
                                    : 'No purchase orders yet.'}
                            </EmptyRow>
                        )}
                    </tbody>
                </Table>
                <Pagination page={purchase_orders} />
            </Card>
        </AppLayout>
    );
}
