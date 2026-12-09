import { usePage } from '@inertiajs/react';

import ConfirmAction from '@/components/ConfirmAction';
import MovementTable from '@/components/MovementTable';
import Pagination from '@/components/Pagination';
import {
    Badge,
    ButtonLink,
    Card,
    DescriptionList,
    EmptyRow,
    PageHeader,
    Stat,
    Table,
    Td,
    TextLink,
    Th,
} from '@/components/ui';
import AppLayout from '@/layouts/AppLayout';
import { formatCount, formatMoney } from '@/lib/format';
import type { Category, Location, Paginated, Product, StockMovement, Supplier } from '@/types';

interface Props {
    product: Product & { category: Category | null; supplier: Supplier | null };
    levels: { id: number; location_id: number; quantity: number; location: Location }[];
    on_hand: number;
    stock_value: string;
    movements: Paginated<StockMovement>;
}

export default function Show({ product, levels, on_hand, stock_value, movements }: Props) {
    const { can } = usePage().props.auth;
    const archived = product.archived_at !== null;
    const low = !archived && product.reorder_point > 0 && on_hand <= product.reorder_point;

    return (
        <AppLayout title={product.name}>
            <PageHeader
                title={
                    <span className="flex flex-wrap items-center gap-2">
                        {product.name}
                        {archived && <Badge>Archived</Badge>}
                        {low && <Badge tone="amber">Low stock</Badge>}
                    </span>
                }
                description={product.sku}
                actions={
                    <>
                        {!archived && (
                            <>
                                <ButtonLink
                                    href={`/stock-receipts/create?product_id=${product.id}`}
                                    variant="secondary"
                                >
                                    Receive
                                </ButtonLink>
                                <ButtonLink href={`/stock-issues/create?product_id=${product.id}`} variant="secondary">
                                    Issue
                                </ButtonLink>
                                <ButtonLink
                                    href={`/stock-transfers/create?product_id=${product.id}`}
                                    variant="secondary"
                                >
                                    Transfer
                                </ButtonLink>
                                {can.adjust_stock && (
                                    <ButtonLink
                                        href={`/stock-adjustments/create?product_id=${product.id}`}
                                        variant="secondary"
                                    >
                                        Adjust
                                    </ButtonLink>
                                )}
                            </>
                        )}
                        {can.manage_catalog && (
                            <>
                                <ButtonLink href={`/products/${product.id}/edit`} variant="secondary">
                                    Edit
                                </ButtonLink>
                                {archived ? (
                                    <ConfirmAction
                                        href={`/products/${product.id}/archive`}
                                        method="delete"
                                        variant="secondary"
                                        confirm={`Restore “${product.name}” to the active catalog?`}
                                    >
                                        Restore
                                    </ConfirmAction>
                                ) : (
                                    <ConfirmAction
                                        href={`/products/${product.id}/archive`}
                                        method="post"
                                        confirm={`Archive “${product.name}”? It will be hidden from stock forms, but its history is kept.`}
                                    >
                                        Archive
                                    </ConfirmAction>
                                )}
                            </>
                        )}
                    </>
                }
            />

            <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <Stat label="On hand" value={`${formatCount(on_hand)} ${product.unit}`} />
                <Stat label="Stock value" value={formatMoney(stock_value)} hint="At average cost" />
                <Stat label="Average cost" value={formatMoney(product.cost_price)} />
                <Stat label="Sell price" value={formatMoney(product.sell_price)} />
            </dl>

            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
                <Card title="Details">
                    <DescriptionList
                        items={[
                            ['Category', product.category?.name],
                            [
                                'Supplier',
                                product.supplier && (
                                    <TextLink href={`/suppliers/${product.supplier.id}`}>
                                        {product.supplier.name}
                                    </TextLink>
                                ),
                            ],
                            ['Barcode', product.barcode],
                            ['Unit', product.unit],
                            ['Reorder point', formatCount(product.reorder_point)],
                            ['Reorder quantity', formatCount(product.reorder_quantity)],
                            [
                                'Description',
                                product.description && (
                                    <span className="whitespace-pre-line">{product.description}</span>
                                ),
                            ],
                        ]}
                    />
                </Card>

                <Card title="By location">
                    <Table>
                        <thead>
                            <tr>
                                <Th>Location</Th>
                                <Th align="right">Quantity</Th>
                            </tr>
                        </thead>
                        <tbody>
                            {levels.map((level) => (
                                <tr key={level.id}>
                                    <Td>
                                        <TextLink href={`/locations/${level.location.id}`}>
                                            {level.location.name}
                                        </TextLink>
                                    </Td>
                                    <Td align="right">{formatCount(level.quantity)}</Td>
                                </tr>
                            ))}
                            {levels.length === 0 && <EmptyRow colSpan={2}>Not stocked anywhere yet.</EmptyRow>}
                        </tbody>
                    </Table>
                </Card>
            </div>

            <Card
                title="Movements"
                className="mt-6"
                actions={
                    <TextLink href={`/stock-movements?product_id=${product.id}`} className="text-sm">
                        Filter in ledger
                    </TextLink>
                }
            >
                <MovementTable movements={movements.data} showProduct={false} />
                <Pagination page={movements} />
            </Card>
        </AppLayout>
    );
}
