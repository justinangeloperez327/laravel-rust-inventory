import { usePage } from '@inertiajs/react';

import { ButtonLink, Card, EmptyRow, PageHeader, Table, Td, TextLink, Th } from '@/components/ui';
import AppLayout from '@/layouts/AppLayout';
import { formatCount } from '@/lib/format';
import type { LowStockProduct } from '@/types';

type Row = LowStockProduct & { suggested_order: number };

export default function Index({ products }: { products: Row[] }) {
    const { can } = usePage().props.auth;
    const suppliers = new Map<number, string>();

    for (const product of products) {
        if (product.supplier_id !== null && product.supplier_name !== null) {
            suppliers.set(product.supplier_id, product.supplier_name);
        }
    }

    return (
        <AppLayout title="Low stock">
            <PageHeader
                title="Low stock"
                description="Active products whose total stock is at or below their reorder point. Managers get this list by email each morning."
            />

            {can.manage_purchasing && suppliers.size > 0 && (
                <Card title="Reorder by supplier" className="mb-6">
                    <div className="flex flex-wrap gap-2 p-4">
                        {[...suppliers].map(([id, name]) => (
                            <ButtonLink
                                key={id}
                                href={`/purchase-orders/create?supplier_id=${id}&reorder=1`}
                                variant="secondary"
                            >
                                Draft order for {name}
                            </ButtonLink>
                        ))}
                    </div>
                </Card>
            )}

            <Card>
                <Table>
                    <thead>
                        <tr>
                            <Th>Product</Th>
                            <Th>Supplier</Th>
                            <Th align="right">On hand</Th>
                            <Th align="right">Reorder point</Th>
                            <Th align="right">Suggested order</Th>
                        </tr>
                    </thead>
                    <tbody>
                        {products.map((product) => (
                            <tr key={product.id}>
                                <Td>
                                    <TextLink href={`/products/${product.id}`}>{product.name}</TextLink>
                                    <div className="text-xs whitespace-nowrap text-zinc-500">{product.sku}</div>
                                </Td>
                                <Td className="text-zinc-600">{product.supplier_name ?? 'No supplier'}</Td>
                                <Td
                                    align="right"
                                    className={
                                        product.on_hand === 0
                                            ? 'font-medium text-red-700'
                                            : 'font-medium text-amber-700'
                                    }
                                >
                                    {formatCount(product.on_hand)}
                                </Td>
                                <Td align="right">{formatCount(product.reorder_point)}</Td>
                                <Td align="right">
                                    {formatCount(product.suggested_order)}{' '}
                                    <span className="text-xs text-zinc-500">{product.unit}</span>
                                </Td>
                            </tr>
                        ))}
                        {products.length === 0 && (
                            <EmptyRow colSpan={5}>
                                Nothing to reorder. Every product is above its reorder point.
                            </EmptyRow>
                        )}
                    </tbody>
                </Table>
            </Card>
        </AppLayout>
    );
}
