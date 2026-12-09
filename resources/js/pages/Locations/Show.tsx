import { usePage } from '@inertiajs/react';

import ConfirmAction from '@/components/ConfirmAction';
import MovementTable from '@/components/MovementTable';
import { ButtonLink, Card, EmptyRow, PageHeader, Table, Td, TextLink, Th } from '@/components/ui';
import AppLayout from '@/layouts/AppLayout';
import { formatCount, formatMoney } from '@/lib/format';
import type { Location, Product, StockMovement } from '@/types';

interface Props {
    location: Location;
    stock: { product: Product; quantity: number; value: string }[];
    stock_value: string;
    recent_movements: StockMovement[];
}

export default function Show({ location, stock, stock_value, recent_movements }: Props) {
    const { can } = usePage().props.auth;

    return (
        <AppLayout title={location.name}>
            <PageHeader
                title={location.name}
                description={[location.code, location.address].filter(Boolean).join(' · ')}
                actions={
                    <>
                        <ButtonLink href={`/stock-receipts/create?location_id=${location.id}`} variant="secondary">
                            Receive here
                        </ButtonLink>
                        {can.manage_catalog && (
                            <>
                                <ButtonLink href={`/locations/${location.id}/edit`} variant="secondary">
                                    Edit
                                </ButtonLink>
                                <ConfirmAction
                                    href={`/locations/${location.id}`}
                                    method="delete"
                                    confirm={`Delete the location “${location.name}”?`}
                                >
                                    Delete
                                </ConfirmAction>
                            </>
                        )}
                    </>
                }
            />

            <div className="flex flex-col gap-6">
                <Card title={`Stock on hand · ${formatMoney(stock_value)}`}>
                    <Table>
                        <thead>
                            <tr>
                                <Th>Product</Th>
                                <Th align="right">Quantity</Th>
                                <Th align="right">Value</Th>
                            </tr>
                        </thead>
                        <tbody>
                            {stock.map(({ product, quantity, value }) => (
                                <tr key={product.id}>
                                    <Td>
                                        <TextLink href={`/products/${product.id}`}>{product.name}</TextLink>
                                        <div className="text-xs whitespace-nowrap text-zinc-500">{product.sku}</div>
                                    </Td>
                                    <Td align="right">
                                        {formatCount(quantity)}{' '}
                                        <span className="text-xs text-zinc-500">{product.unit}</span>
                                    </Td>
                                    <Td align="right">{formatMoney(value)}</Td>
                                </tr>
                            ))}
                            {stock.length === 0 && <EmptyRow colSpan={3}>Nothing is stocked here yet.</EmptyRow>}
                        </tbody>
                    </Table>
                </Card>

                <Card title="Recent movements">
                    <MovementTable movements={recent_movements} showLocation={false} />
                </Card>
            </div>
        </AppLayout>
    );
}
