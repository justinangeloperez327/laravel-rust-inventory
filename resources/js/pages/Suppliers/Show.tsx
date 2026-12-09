import { usePage } from '@inertiajs/react';

import ConfirmAction from '@/components/ConfirmAction';
import { StatusBadge } from '@/components/MovementBadge';
import { ButtonLink, Card, DescriptionList, EmptyRow, PageHeader, Table, Td, TextLink, Th } from '@/components/ui';
import AppLayout from '@/layouts/AppLayout';
import { formatDate, formatMoney, purchaseOrderNumber } from '@/lib/format';
import type { Location, Product, PurchaseOrder, Supplier } from '@/types';

interface Props {
    supplier: Supplier;
    products: Product[];
    purchase_orders: (PurchaseOrder & { location: Location })[];
}

export default function Show({ supplier, products, purchase_orders }: Props) {
    const { can } = usePage().props.auth;

    return (
        <AppLayout title={supplier.name}>
            <PageHeader
                title={supplier.name}
                actions={
                    <>
                        {can.manage_purchasing && (
                            <ButtonLink href={`/purchase-orders/create?supplier_id=${supplier.id}`}>
                                New purchase order
                            </ButtonLink>
                        )}
                        {can.manage_catalog && (
                            <>
                                <ButtonLink href={`/suppliers/${supplier.id}/edit`} variant="secondary">
                                    Edit
                                </ButtonLink>
                                <ConfirmAction
                                    href={`/suppliers/${supplier.id}`}
                                    method="delete"
                                    confirm={`Delete the supplier “${supplier.name}”?`}
                                >
                                    Delete
                                </ConfirmAction>
                            </>
                        )}
                    </>
                }
            />

            <div className="flex flex-col gap-6">
                <Card title="Contact">
                    <DescriptionList
                        items={[
                            ['Contact', supplier.contact_name],
                            [
                                'Email',
                                supplier.email && (
                                    <a className="text-teal-800 hover:underline" href={`mailto:${supplier.email}`}>
                                        {supplier.email}
                                    </a>
                                ),
                            ],
                            ['Phone', supplier.phone],
                            [
                                'Address',
                                supplier.address && <span className="whitespace-pre-line">{supplier.address}</span>,
                            ],
                            ['Notes', supplier.notes && <span className="whitespace-pre-line">{supplier.notes}</span>],
                        ]}
                    />
                </Card>

                <Card title="Products">
                    <Table>
                        <thead>
                            <tr>
                                <Th>Product</Th>
                                <Th align="right">Cost price</Th>
                                <Th align="right">Reorder point</Th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.map((product) => (
                                <tr key={product.id}>
                                    <Td>
                                        <TextLink href={`/products/${product.id}`}>{product.name}</TextLink>
                                        <div className="text-xs whitespace-nowrap text-zinc-500">{product.sku}</div>
                                    </Td>
                                    <Td align="right">{formatMoney(product.cost_price)}</Td>
                                    <Td align="right">{product.reorder_point}</Td>
                                </tr>
                            ))}
                            {products.length === 0 && <EmptyRow colSpan={3}>No products from this supplier.</EmptyRow>}
                        </tbody>
                    </Table>
                </Card>

                <Card title="Recent purchase orders">
                    <Table>
                        <thead>
                            <tr>
                                <Th>Order</Th>
                                <Th>Status</Th>
                                <Th>Deliver to</Th>
                                <Th>Expected</Th>
                            </tr>
                        </thead>
                        <tbody>
                            {purchase_orders.map((order) => (
                                <tr key={order.id}>
                                    <Td>
                                        <TextLink href={`/purchase-orders/${order.id}`}>
                                            {purchaseOrderNumber(order.id)}
                                        </TextLink>
                                    </Td>
                                    <Td>
                                        <StatusBadge status={order.status} />
                                    </Td>
                                    <Td>{order.location.name}</Td>
                                    <Td className="text-zinc-600">
                                        {order.expected_on ? formatDate(order.expected_on) : '—'}
                                    </Td>
                                </tr>
                            ))}
                            {purchase_orders.length === 0 && <EmptyRow colSpan={4}>No purchase orders yet.</EmptyRow>}
                        </tbody>
                    </Table>
                </Card>
            </div>
        </AppLayout>
    );
}
