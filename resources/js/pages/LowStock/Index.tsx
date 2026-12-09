import { usePage } from '@inertiajs/react';
import { useState } from 'react';

import { ListFooter } from '@/components/Pagination';

import { Button, ButtonLink, Card, EmptyRow, PageHeader, Table, Td, TextField, TextLink, Th } from '@/components/ui';
import AppLayout from '@/layouts/AppLayout';
import { formatCount } from '@/lib/format';
import type { LowStockProduct } from '@/types';

type Row = LowStockProduct & { suggested_order: number };

export default function Index({ products }: { products: Row[] }) {
    const { can } = usePage().props.auth;
    const [search, setSearch] = useState('');
    const term = search.trim().toLowerCase();
    const shown = products.filter((product) =>
        [product.name, product.sku, product.supplier_name ?? ''].some((value) => value.toLowerCase().includes(term)),
    );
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
                <div className="border-b border-zinc-200 p-4">
                    <TextField
                        label="Search low stock"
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
                            <Th>Product</Th>
                            <Th className="hidden sm:table-cell">Supplier</Th>
                            <Th align="right" sorted="ascending">
                                On hand
                            </Th>
                            <Th align="right" className="hidden sm:table-cell">
                                Reorder point
                            </Th>
                            <Th align="right">Suggested order</Th>
                        </tr>
                    </thead>
                    <tbody>
                        {shown.map((product) => (
                            <tr key={product.id}>
                                <Td>
                                    <TextLink href={`/products/${product.id}`}>{product.name}</TextLink>
                                    <div className="text-xs whitespace-nowrap text-zinc-500">{product.sku}</div>
                                </Td>
                                <Td className="hidden text-zinc-600 sm:table-cell">
                                    {product.supplier_name ?? 'No supplier'}
                                </Td>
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
                                <Td align="right" className="hidden sm:table-cell">
                                    {formatCount(product.reorder_point)}
                                </Td>
                                <Td align="right">
                                    {formatCount(product.suggested_order)}{' '}
                                    <span className="text-xs text-zinc-500">{product.unit}</span>
                                </Td>
                            </tr>
                        ))}
                        {products.length === 0 && (
                            <EmptyRow
                                colSpan={5}
                                title="Nothing to reorder"
                                action={
                                    <ButtonLink href="/products" variant="secondary">
                                        View products
                                    </ButtonLink>
                                }
                            >
                                Every active product is above its reorder point. Set reorder points on products to be
                                warned before they run out.
                            </EmptyRow>
                        )}
                        {products.length > 0 && shown.length === 0 && (
                            <EmptyRow
                                colSpan={5}
                                title={`Nothing matches “${search}”`}
                                action={
                                    <Button variant="secondary" onClick={() => setSearch('')}>
                                        Clear all filters
                                    </Button>
                                }
                            >
                                Search by product name, SKU or supplier.
                            </EmptyRow>
                        )}
                    </tbody>
                </Table>
                <ListFooter shown={shown.length} total={products.length} noun="products" />
            </Card>
        </AppLayout>
    );
}
