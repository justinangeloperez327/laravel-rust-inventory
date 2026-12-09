import { Form, usePage } from '@inertiajs/react';

import Pagination from '@/components/Pagination';
import {
    Badge,
    Button,
    ButtonLink,
    Card,
    DownloadLink,
    EmptyRow,
    PageHeader,
    SelectField,
    Table,
    Td,
    TextField,
    TextLink,
    Th,
} from '@/components/ui';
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
                actions={
                    <>
                        <DownloadLink href="/stock-levels/export">Export stock CSV</DownloadLink>
                        {can.manage_catalog && <ButtonLink href="/products/create">Add product</ButtonLink>}
                    </>
                }
            />

            <Card>
                <Form
                    action="/products"
                    method="get"
                    className="grid grid-cols-1 items-end gap-3 border-b border-zinc-200 p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_auto]"
                >
                    <TextField
                        label="Search"
                        name="search"
                        defaultValue={filters.search}
                        placeholder="Name, SKU or barcode"
                    />
                    <SelectField label="Category" name="category_id" defaultValue={filters.category_id ?? ''}>
                        <option value="">All categories</option>
                        {categories.map((category) => (
                            <option key={category.id} value={category.id}>
                                {category.name}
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
                    <SelectField label="Status" name="status" defaultValue={filters.status}>
                        <option value="active">Active</option>
                        <option value="archived">Archived</option>
                        <option value="all">All</option>
                    </SelectField>
                    <Button type="submit" variant="secondary">
                        Filter
                    </Button>
                </Form>
                <Table>
                    <thead>
                        <tr>
                            <Th>Product</Th>
                            <Th className="hidden md:table-cell">Category</Th>
                            <Th className="hidden md:table-cell">Supplier</Th>
                            <Th align="right">On hand</Th>
                            <Th align="right">Cost</Th>
                            <Th align="right">Price</Th>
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
                                <Td align="right">{formatMoney(product.cost_price)}</Td>
                                <Td align="right">{formatMoney(product.sell_price)}</Td>
                            </tr>
                        ))}
                        {products.data.length === 0 && (
                            <EmptyRow colSpan={6}>
                                {filtered ? (
                                    <>
                                        No products match these filters.{' '}
                                        <TextLink href="/products">Clear filters</TextLink>
                                    </>
                                ) : (
                                    'No products yet.'
                                )}
                            </EmptyRow>
                        )}
                    </tbody>
                </Table>
                <Pagination page={products} />
            </Card>
        </AppLayout>
    );
}
