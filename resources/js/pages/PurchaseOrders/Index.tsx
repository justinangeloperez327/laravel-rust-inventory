import { usePage } from '@inertiajs/react';

import ListToolbar from '@/components/ListToolbar';
import { StatusBadge } from '@/components/MovementBadge';
import Pagination from '@/components/Pagination';
import { ButtonLink, Card, EmptyRow, PageHeader, Table, Td, TextLink, Th } from '@/components/ui';
import AppLayout from '@/layouts/AppLayout';
import { formatDate, formatMoney, statusLabels } from '@/lib/format';
import type { Location, Paginated, PurchaseOrder, PurchaseOrderStatus, Supplier } from '@/types';

type Row = PurchaseOrder & { supplier: Supplier; location: Location; number: string; total: string };

interface Props {
    purchase_orders: Paginated<Row>;
    filters: { search: string; status: PurchaseOrderStatus | null; supplier_id: number | null };
    suppliers: Supplier[];
}

export default function Index({ purchase_orders, filters, suppliers }: Props) {
    const { can } = usePage().props.auth;
    const filtered = filters.search !== '' || filters.status !== null || filters.supplier_id !== null;
    const newOrder = can.manage_purchasing && (
        <ButtonLink href="/purchase-orders/create">New purchase order</ButtonLink>
    );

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
                <ListToolbar
                    action="/purchase-orders"
                    searchLabel="Search order numbers and references"
                    search={filters.search}
                    filters={[
                        {
                            name: 'status',
                            label: 'Status',
                            value: filters.status,
                            anyLabel: 'Any status',
                            options: (Object.keys(statusLabels) as PurchaseOrderStatus[]).map((status) => ({
                                value: status,
                                label: statusLabels[status],
                            })),
                        },
                        {
                            name: 'supplier_id',
                            label: 'Supplier',
                            value: filters.supplier_id,
                            anyLabel: 'All suppliers',
                            options: suppliers.map((supplier) => ({ value: supplier.id, label: supplier.name })),
                        },
                    ]}
                />
                <Table>
                    <thead>
                        <tr>
                            <Th sorted="descending">Order</Th>
                            <Th>Supplier</Th>
                            <Th>Status</Th>
                            <Th className="hidden md:table-cell">Deliver to</Th>
                            <Th className="hidden md:table-cell">Expected</Th>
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
                                <Td className="hidden text-zinc-600 md:table-cell">{order.location.name}</Td>
                                <Td className="hidden text-zinc-600 md:table-cell">
                                    {order.expected_on ? formatDate(order.expected_on) : '—'}
                                </Td>
                                <Td align="right">{formatMoney(order.total)}</Td>
                            </tr>
                        ))}
                        {purchase_orders.data.length === 0 &&
                            (filtered ? (
                                <EmptyRow
                                    colSpan={6}
                                    title="No purchase orders match"
                                    action={
                                        <ButtonLink href="/purchase-orders" variant="secondary">
                                            Clear all filters
                                        </ButtonLink>
                                    }
                                >
                                    Search by order number, like PO-00012, or the supplier's reference.
                                </EmptyRow>
                            ) : (
                                <EmptyRow colSpan={6} title="No purchase orders yet" action={newOrder}>
                                    Raise an order with a supplier, then receive the delivery straight into stock.
                                </EmptyRow>
                            ))}
                    </tbody>
                </Table>
                <Pagination page={purchase_orders} noun="purchase orders" />
            </Card>
        </AppLayout>
    );
}
