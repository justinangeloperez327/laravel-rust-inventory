import { usePage } from '@inertiajs/react';
import { useState } from 'react';

import MovementTable from '@/components/MovementTable';
import { ConfirmAction, SlideOver } from '@/components/overlays';
import Pagination from '@/components/Pagination';
import { StockActionForm, stockActions } from '@/components/StockFields';
import type { StockAction } from '@/components/StockFields';
import {
    Badge,
    Button,
    ButtonLink,
    Card,
    DescriptionList,
    EmptyRow,
    PageHeader,
    Stat,
    Table,
    Tabs,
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
    locations: Location[];
    on_hand: number;
    stock_value: string;
    movements: Paginated<StockMovement>;
}

export default function Show({ product, levels, locations, on_hand, stock_value, movements }: Props) {
    const { can } = usePage().props.auth;
    const [action, setAction] = useState<StockAction | null>(null);
    const archived = product.archived_at !== null;
    const low = !archived && product.reorder_point > 0 && on_hand <= product.reorder_point;
    const available = Object.fromEntries(levels.map((level) => [level.location_id, level.quantity]));
    const option = {
        id: product.id,
        sku: product.sku,
        name: product.name,
        unit: product.unit,
        cost_price: product.cost_price,
        supplier_id: product.supplier_id,
    };
    const stockButtons: [StockAction, string][] = [
        ['receipt', 'Receive'],
        ['issue', 'Issue'],
        ['transfer', 'Transfer'],
    ];

    if (can.adjust_stock) {
        stockButtons.push(['adjustment', 'Adjust']);
    }

    return (
        <AppLayout title={product.name}>
            <PageHeader
                title={product.name}
                meta={
                    <>
                        <span className="whitespace-nowrap">SKU {product.sku}</span>
                        {product.category && <span>{product.category.name}</span>}
                        {product.supplier && (
                            <TextLink href={`/suppliers/${product.supplier.id}`}>{product.supplier.name}</TextLink>
                        )}
                        {archived && <Badge>Archived</Badge>}
                        {low && <Badge tone="amber">Low stock</Badge>}
                    </>
                }
                actions={
                    <>
                        {!archived &&
                            stockButtons.map(([kind, label]) => (
                                <Button key={kind} variant="secondary" onClick={() => setAction(kind)}>
                                    {label}
                                </Button>
                            ))}
                        {can.manage_catalog && (
                            <>
                                <ButtonLink href={`/products/${product.id}/edit`} variant="secondary">
                                    Edit
                                </ButtonLink>
                                {archived ? (
                                    <ConfirmAction
                                        href={`/products/${product.id}/archive`}
                                        method="delete"
                                        title={`Restore ${product.name}?`}
                                        body="It goes back into the catalog and can be received, issued and ordered again."
                                        confirmLabel="Restore product"
                                        tone="primary"
                                    >
                                        Restore
                                    </ConfirmAction>
                                ) : (
                                    <ConfirmAction
                                        href={`/products/${product.id}/archive`}
                                        method="post"
                                        title={`Archive ${product.name}?`}
                                        body="It's hidden from stock forms and new orders. Its stock history is kept, and you can restore it later."
                                        confirmLabel="Archive product"
                                        cancelLabel="Keep active"
                                    >
                                        Archive
                                    </ConfirmAction>
                                )}
                            </>
                        )}
                    </>
                }
            />

            <dl className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
                <Stat label="On hand" value={`${formatCount(on_hand)} ${product.unit}`} />
                <Stat label="Stock value" value={formatMoney(stock_value)} hint="At average cost" />
                <Stat label="Average cost" value={formatMoney(product.cost_price)} />
                <Stat label="Sell price" value={formatMoney(product.sell_price)} />
            </dl>

            <Tabs
                tabs={[
                    {
                        id: 'stock',
                        label: 'Stock by location',
                        count: levels.length,
                        content: (
                            <Card>
                                <Table>
                                    <thead>
                                        <tr>
                                            <Th sorted="ascending">Location</Th>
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
                                        {levels.length === 0 && (
                                            <EmptyRow
                                                colSpan={2}
                                                title="Not stocked anywhere yet"
                                                action={
                                                    !archived && (
                                                        <Button onClick={() => setAction('receipt')}>
                                                            Receive stock
                                                        </Button>
                                                    )
                                                }
                                            >
                                                Receive the first delivery to see quantities per location here.
                                            </EmptyRow>
                                        )}
                                    </tbody>
                                </Table>
                            </Card>
                        ),
                    },
                    {
                        id: 'movements',
                        label: 'Movements',
                        count: movements.total,
                        content: (
                            <Card
                                actions={
                                    <TextLink
                                        href={`/stock-movements?product_id=${product.id}`}
                                        className="inline-flex min-h-9 items-center text-sm pointer-coarse:min-h-11"
                                    >
                                        Open in ledger
                                    </TextLink>
                                }
                                title="Stock movements"
                            >
                                <MovementTable movements={movements.data} showProduct={false} />
                                <Pagination page={movements} noun="movements" />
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
                        ),
                    },
                ]}
            />

            <SlideOver
                open={action !== null}
                onClose={() => setAction(null)}
                title={action ? `${stockActions[action].title}: ${product.name}` : ''}
                description={action && stockActions[action].description}
            >
                {action && (
                    <StockActionForm
                        key={action}
                        kind={action}
                        compact
                        product={option}
                        locations={locations}
                        available={available}
                        onSuccess={() => setAction(null)}
                        cancel={
                            <Button variant="ghost" onClick={() => setAction(null)}>
                                Cancel
                            </Button>
                        }
                    />
                )}
            </SlideOver>
        </AppLayout>
    );
}
