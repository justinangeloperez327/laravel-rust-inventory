import { usePage } from '@inertiajs/react';

import { StatusBadge } from '@/components/MovementBadge';
import { ConfirmAction } from '@/components/overlays';
import { ButtonLink, Card, DescriptionList, PageHeader, Table, Tabs, Td, TextLink, Th } from '@/components/ui';
import AppLayout from '@/layouts/AppLayout';
import { formatCount, formatDate, formatDateTime, formatMoney } from '@/lib/format';
import type { Location, Product, PurchaseOrder, PurchaseOrderItem, Supplier, User } from '@/types';

interface Props {
    order: Omit<PurchaseOrder, 'items'> & {
        supplier: Supplier;
        location: Location;
        user: User | null;
        items: (PurchaseOrderItem & { product: Product })[];
    };
    number: string;
    total: string;
}

export default function Show({ order, number, total }: Props) {
    const { can } = usePage().props.auth;
    const receivable = order.status === 'ordered' || order.status === 'partially_received';
    const cancellable = order.status !== 'received' && order.status !== 'cancelled';

    return (
        <AppLayout title={number}>
            <PageHeader
                title={number}
                meta={
                    <>
                        <StatusBadge status={order.status} />
                        <TextLink href={`/suppliers/${order.supplier.id}`}>{order.supplier.name}</TextLink>
                        <span>To {order.location.name}</span>
                        <span className="tabular-nums">Total {formatMoney(total)}</span>
                    </>
                }
                actions={
                    <>
                        {receivable && (
                            <ButtonLink href={`/purchase-orders/${order.id}/receipts/create`}>
                                Receive delivery
                            </ButtonLink>
                        )}
                        {order.status === 'draft' && can.manage_purchasing && (
                            <>
                                <ConfirmAction
                                    href={`/purchase-orders/${order.id}/placement`}
                                    method="post"
                                    variant="primary"
                                    title={`Place ${number} with ${order.supplier.name}?`}
                                    body={`${order.items.length} items, ${formatMoney(total)}. Once placed, the order can't be edited; it can only be received or cancelled.`}
                                    confirmLabel="Place order"
                                    cancelLabel="Keep as draft"
                                    tone="primary"
                                >
                                    Place order
                                </ConfirmAction>
                                <ButtonLink href={`/purchase-orders/${order.id}/edit`} variant="secondary">
                                    Edit
                                </ButtonLink>
                                <ConfirmAction
                                    href={`/purchase-orders/${order.id}`}
                                    method="delete"
                                    title={`Delete the draft ${number}?`}
                                    body="The draft and its items are removed. Nothing has been sent to the supplier."
                                    confirmLabel="Delete draft"
                                >
                                    Delete draft
                                </ConfirmAction>
                            </>
                        )}
                        {order.status !== 'draft' && cancellable && can.manage_purchasing && (
                            <ConfirmAction
                                href={`/purchase-orders/${order.id}/cancellation`}
                                method="post"
                                title={`Cancel ${number}?`}
                                body="Nothing more can be received against it. Stock already received stays in stock. Let the supplier know separately."
                                confirmLabel="Cancel order"
                                cancelLabel="Keep order"
                            >
                                Cancel order
                            </ConfirmAction>
                        )}
                    </>
                }
            />

            <Tabs
                tabs={[
                    {
                        id: 'items',
                        label: 'Items',
                        count: order.items.length,
                        content: (
                            <Card
                                title="Items"
                                actions={
                                    order.status !== 'draft' && (
                                        <TextLink
                                            href="/stock-movements?type=purchase_receipt"
                                            className="inline-flex min-h-9 items-center text-sm pointer-coarse:min-h-11"
                                        >
                                            Receipts in the ledger
                                        </TextLink>
                                    )
                                }
                            >
                                <Table>
                                    <thead>
                                        <tr>
                                            <Th>Product</Th>
                                            <Th align="right">Ordered</Th>
                                            <Th align="right">Received</Th>
                                            <Th align="right" className="hidden sm:table-cell">
                                                Unit cost
                                            </Th>
                                            <Th align="right">Line total</Th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {order.items.map((item) => (
                                            <tr key={item.id}>
                                                <Td>
                                                    <TextLink href={`/products/${item.product.id}`}>
                                                        {item.product.name}
                                                    </TextLink>
                                                    <div className="text-xs whitespace-nowrap text-zinc-500">
                                                        {item.product.sku}
                                                    </div>
                                                </Td>
                                                <Td align="right">
                                                    {formatCount(item.quantity_ordered)}{' '}
                                                    <span className="text-xs text-zinc-500">{item.product.unit}</span>
                                                </Td>
                                                <Td
                                                    align="right"
                                                    className={
                                                        item.quantity_received >= item.quantity_ordered
                                                            ? 'text-emerald-700'
                                                            : undefined
                                                    }
                                                >
                                                    {formatCount(item.quantity_received)}
                                                </Td>
                                                <Td align="right" className="hidden sm:table-cell">
                                                    {formatMoney(item.unit_cost)}
                                                </Td>
                                                <Td align="right">
                                                    {formatMoney(Number(item.unit_cost) * item.quantity_ordered)}
                                                </Td>
                                            </tr>
                                        ))}
                                    </tbody>
                                    <tfoot>
                                        <tr>
                                            <Td colSpan={4} align="right" className="hidden font-medium sm:table-cell">
                                                Total
                                            </Td>
                                            <Td colSpan={3} align="right" className="font-medium sm:hidden">
                                                Total
                                            </Td>
                                            <Td align="right" className="font-semibold">
                                                {formatMoney(total)}
                                            </Td>
                                        </tr>
                                    </tfoot>
                                </Table>
                            </Card>
                        ),
                    },
                    {
                        id: 'details',
                        label: 'Details',
                        content: (
                            <Card>
                                <DescriptionList
                                    items={[
                                        [
                                            'Supplier',
                                            <TextLink href={`/suppliers/${order.supplier.id}`}>
                                                {order.supplier.name}
                                            </TextLink>,
                                        ],
                                        ['Deliver to', order.location.name],
                                        ['Supplier reference', order.supplier_reference],
                                        ['Expected delivery', order.expected_on && formatDate(order.expected_on)],
                                        [
                                            'Created',
                                            `${formatDateTime(order.created_at)}${order.user ? ` by ${order.user.name}` : ''}`,
                                        ],
                                        ['Ordered', order.ordered_at && formatDateTime(order.ordered_at)],
                                        ['Received', order.received_at && formatDateTime(order.received_at)],
                                        ['Cancelled', order.cancelled_at && formatDateTime(order.cancelled_at)],
                                        [
                                            'Notes',
                                            order.notes && <span className="whitespace-pre-line">{order.notes}</span>,
                                        ],
                                    ]}
                                />
                            </Card>
                        ),
                    },
                ]}
            />
        </AppLayout>
    );
}
