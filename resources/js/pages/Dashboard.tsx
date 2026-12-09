import MovementTable from '@/components/MovementTable';
import { ButtonLink, Card, EmptyRow, PageHeader, Stat, Table, Td, TextLink, Th } from '@/components/ui';
import AppLayout from '@/layouts/AppLayout';
import { formatCount, formatMoney } from '@/lib/format';
import type { LowStockProduct, StockMovement } from '@/types';

interface Props {
    summary: {
        products: number;
        locations: number;
        units_on_hand: number;
        stock_value: string;
        low_stock: number;
        open_purchase_orders: number;
    };
    low_stock: LowStockProduct[];
    recent_movements: StockMovement[];
}

export default function Dashboard({ summary, low_stock, recent_movements }: Props) {
    return (
        <AppLayout title="Dashboard">
            <PageHeader
                title="Dashboard"
                description="What's in stock, what needs reordering, and what moved most recently."
                actions={
                    <>
                        <ButtonLink href="/stock-receipts/create" variant="secondary">
                            Receive stock
                        </ButtonLink>
                        <ButtonLink href="/stock-issues/create">Issue stock</ButtonLink>
                    </>
                }
            />

            <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <Stat label="Stock value" value={formatMoney(summary.stock_value)} hint="At average cost" />
                <Stat
                    label="Units on hand"
                    value={formatCount(summary.units_on_hand)}
                    hint={`${summary.products} products · ${summary.locations} locations`}
                />
                <Stat label="Low stock" value={formatCount(summary.low_stock)} hint="At or below reorder point" />
                <Stat
                    label="Open purchase orders"
                    value={formatCount(summary.open_purchase_orders)}
                    hint="Ordered, not yet received"
                />
            </dl>

            <div className="mt-6 grid grid-cols-1 gap-6 2xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
                <Card
                    title="Needs reordering"
                    actions={
                        <TextLink
                            href="/low-stock"
                            className="inline-flex min-h-9 items-center text-sm pointer-coarse:min-h-11"
                        >
                            View all
                        </TextLink>
                    }
                >
                    <Table>
                        <thead>
                            <tr>
                                <Th>Product</Th>
                                <Th align="right" sorted="ascending">
                                    On hand
                                </Th>
                                <Th align="right">Reorder at</Th>
                            </tr>
                        </thead>
                        <tbody>
                            {low_stock.map((product) => (
                                <tr key={product.id}>
                                    <Td>
                                        <TextLink href={`/products/${product.id}`}>{product.name}</TextLink>
                                        <div className="text-xs whitespace-nowrap text-zinc-500">{product.sku}</div>
                                    </Td>
                                    <Td align="right" className="font-medium text-red-700">
                                        {formatCount(product.on_hand)}
                                    </Td>
                                    <Td align="right">{formatCount(product.reorder_point)}</Td>
                                </tr>
                            ))}
                            {low_stock.length === 0 && (
                                <EmptyRow
                                    colSpan={3}
                                    title="Nothing to reorder"
                                    action={
                                        <ButtonLink href="/products" variant="secondary">
                                            Review reorder points
                                        </ButtonLink>
                                    }
                                >
                                    Every active product is above its reorder point.
                                </EmptyRow>
                            )}
                        </tbody>
                    </Table>
                </Card>

                <Card
                    title="Recent activity"
                    actions={
                        <TextLink
                            href="/stock-movements"
                            className="inline-flex min-h-9 items-center text-sm pointer-coarse:min-h-11"
                        >
                            All movements
                        </TextLink>
                    }
                >
                    <MovementTable
                        movements={recent_movements}
                        emptyAction={<ButtonLink href="/stock-receipts/create">Receive stock</ButtonLink>}
                    />
                </Card>
            </div>
        </AppLayout>
    );
}
