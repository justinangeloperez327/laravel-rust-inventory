import { usePage } from '@inertiajs/react';

import ListToolbar from '@/components/ListToolbar';
import Pagination from '@/components/Pagination';
import { Badge, ButtonLink, Card, EmptyRow, PageHeader, Table, Td, TextLink, Th } from '@/components/ui';
import AppLayout from '@/layouts/AppLayout';
import { formatCount, formatMoney } from '@/lib/format';
import type { Category, Paginated, Product, Supplier } from '@/types';

type Row = Product & { category: Category | null; supplier: Supplier | null; on_hand: number };

interface Props {
    products: Paginated<Row>;
    filters: {
        search: string;
        category_id: number | null;
        supplier_id: number | null;
        status: 'active' | 'archived' | 'all';
    };
    categories: Category[];
    suppliers: Supplier[];
}

function stockBadge(product: Row) {
    if (product.archived_at) {
        return <Badge>Archived</Badge>;
    }

    if (product.on_hand === 0) {
        return <Badge tone="red">Out of stock</Badge>;
    }

    if (product.reorder_point > 0 && product.on_hand <= product.reorder_point) {
        return <Badge tone="amber">Low</Badge>;
    }

    return null;
}

export default function Index({ products, filters, categories, suppliers }: Props) {
    const { can } = usePage().props.auth;
    const filtered =
        filters.search !== '' ||
        filters.category_id !== null ||
        filters.supplier_id !== null ||
        filters.status !== 'active';

    return (
        <AppLayout title="Products">
            <PageHeader
                title="Products"
                description="Everything you stock, with what's on hand across all locations."
                actions={can.manage_catalog && <ButtonLink href="/products/create">Add product</ButtonLink>}
            />

            <Card>
                <ListToolbar
                    action="/products"
                    searchLabel="Search products"
                    search={filters.search}
                    exportHref="/stock-levels/export"
                    filters={[
                        {
                            name: 'category_id',
                            label: 'Category',
                            value: filters.category_id,
                            anyLabel: 'All categories',
                            options: categories.map((category) => ({ value: category.id, label: category.name })),
                        },
                        {
                            name: 'supplier_id',
                            label: 'Supplier',
                            value: filters.supplier_id,
                            anyLabel: 'All suppliers',
                            options: suppliers.map((supplier) => ({ value: supplier.id, label: supplier.name })),
                        },
                        {
                            name: 'status',
                            label: 'Status',
                            value: filters.status,
                            anyLabel: 'Active',
                            defaultValue: 'active',
                            options: [
                                { value: 'active', label: 'Active' },
                                { value: 'archived', label: 'Archived' },
                                { value: 'all', label: 'Active and archived' },
                            ],
                        },
                    ]}
                />
                <Table>
                    <thead>
                        <tr>
                            <Th sorted="ascending">Product</Th>
                            <Th className="hidden md:table-cell">Category</Th>
                            <Th className="hidden md:table-cell">Supplier</Th>
                            <Th align="right">On hand</Th>
                            <Th align="right" className="hidden sm:table-cell">
                                Cost
                            </Th>
                            <Th align="right" className="hidden sm:table-cell">
                                Price
                            </Th>
                        </tr>
                    </thead>
                    <tbody>
                        {products.data.map((product) => (
                            <tr key={product.id}>
                                <Td>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <TextLink href={`/products/${product.id}`}>{product.name}</TextLink>
                                        {stockBadge(product)}
                                    </div>
                                    <div className="text-xs whitespace-nowrap text-zinc-500">{product.sku}</div>
                                </Td>
                                <Td className="hidden text-zinc-600 md:table-cell">{product.category?.name ?? '—'}</Td>
                                <Td className="hidden text-zinc-600 md:table-cell">{product.supplier?.name ?? '—'}</Td>
                                <Td align="right">
                                    {formatCount(product.on_hand)}{' '}
                                    <span className="text-xs text-zinc-500">{product.unit}</span>
                                </Td>
                                <Td align="right" className="hidden sm:table-cell">
                                    {formatMoney(product.cost_price)}
                                </Td>
                                <Td align="right" className="hidden sm:table-cell">
                                    {formatMoney(product.sell_price)}
                                </Td>
                            </tr>
                        ))}
                        {products.data.length === 0 &&
                            (filtered ? (
                                <EmptyRow
                                    colSpan={6}
                                    title="No products match"
                                    action={
                                        <ButtonLink href="/products" variant="secondary">
                                            Clear all filters
                                        </ButtonLink>
                                    }
                                >
                                    Try a shorter search, or a different category, supplier or status.
                                </EmptyRow>
                            ) : (
                                <EmptyRow
                                    colSpan={6}
                                    title="No products yet"
                                    action={
                                        can.manage_catalog && (
                                            <ButtonLink href="/products/create">Add product</ButtonLink>
                                        )
                                    }
                                >
                                    Add the items you stock so you can receive, issue and count them.
                                </EmptyRow>
                            ))}
                    </tbody>
                </Table>
                <Pagination page={products} noun="products" />
            </Card>
        </AppLayout>
    );
}
