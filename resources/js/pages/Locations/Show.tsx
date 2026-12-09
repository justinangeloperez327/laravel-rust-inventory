import { Form, usePage } from '@inertiajs/react';
import { useState } from 'react';

import { LocationFields } from '@/components/CatalogFields';
import MovementTable from '@/components/MovementTable';
import { ConfirmAction, SlideOver } from '@/components/overlays';
import {
    Button,
    ButtonLink,
    Card,
    EmptyRow,
    FormActions,
    PageHeader,
    Table,
    Tabs,
    Td,
    TextLink,
    Th,
} from '@/components/ui';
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
    const [editing, setEditing] = useState(false);
    const receive = (
        <ButtonLink href={`/stock-receipts/create?location_id=${location.id}`} variant="secondary">
            Receive here
        </ButtonLink>
    );

    return (
        <AppLayout title={location.name}>
            <PageHeader
                title={location.name}
                meta={
                    <>
                        <span className="font-mono">{location.code}</span>
                        {location.address && <span>{location.address}</span>}
                        <span className="tabular-nums">Stock value {formatMoney(stock_value)}</span>
                    </>
                }
                actions={
                    <>
                        {receive}
                        {can.manage_catalog && (
                            <>
                                <Button variant="secondary" onClick={() => setEditing(true)}>
                                    Edit
                                </Button>
                                <ConfirmAction
                                    href={`/locations/${location.id}`}
                                    method="delete"
                                    title={`Delete the location ${location.name}?`}
                                    body="Only locations that have never held stock can be deleted."
                                    confirmLabel="Delete location"
                                >
                                    Delete
                                </ConfirmAction>
                            </>
                        )}
                    </>
                }
            />

            <Tabs
                tabs={[
                    {
                        id: 'stock',
                        label: 'Stock on hand',
                        count: stock.length,
                        content: (
                            <Card>
                                <Table>
                                    <thead>
                                        <tr>
                                            <Th sorted="ascending">Product</Th>
                                            <Th align="right">Quantity</Th>
                                            <Th align="right">Value</Th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {stock.map(({ product, quantity, value }) => (
                                            <tr key={product.id}>
                                                <Td>
                                                    <TextLink href={`/products/${product.id}`}>{product.name}</TextLink>
                                                    <div className="text-xs whitespace-nowrap text-zinc-500">
                                                        {product.sku}
                                                    </div>
                                                </Td>
                                                <Td align="right">
                                                    {formatCount(quantity)}{' '}
                                                    <span className="text-xs text-zinc-500">{product.unit}</span>
                                                </Td>
                                                <Td align="right">{formatMoney(value)}</Td>
                                            </tr>
                                        ))}
                                        {stock.length === 0 && (
                                            <EmptyRow colSpan={3} title="Nothing is stocked here yet" action={receive}>
                                                Receive or transfer stock into this location to see it here.
                                            </EmptyRow>
                                        )}
                                    </tbody>
                                </Table>
                            </Card>
                        ),
                    },
                    {
                        id: 'movements',
                        label: 'Recent movements',
                        count: recent_movements.length,
                        content: (
                            <Card
                                title="Recent movements"
                                actions={
                                    <TextLink
                                        href={`/stock-movements?location_id=${location.id}`}
                                        className="inline-flex min-h-9 items-center text-sm pointer-coarse:min-h-11"
                                    >
                                        Open in ledger
                                    </TextLink>
                                }
                            >
                                <MovementTable movements={recent_movements} showLocation={false} />
                            </Card>
                        ),
                    },
                ]}
            />

            <SlideOver open={editing} onClose={() => setEditing(false)} title={`Edit ${location.name}`}>
                {editing && (
                    <Form
                        action={`/locations/${location.id}`}
                        method="put"
                        noValidate
                        options={{ preserveScroll: true }}
                        onSuccess={() => setEditing(false)}
                    >
                        {({ errors, processing }) => (
                            <>
                                <LocationFields location={location} errors={errors} />
                                <FormActions>
                                    <Button type="submit" disabled={processing} aria-busy={processing}>
                                        {processing ? 'Saving…' : 'Save location'}
                                    </Button>
                                    <Button variant="ghost" onClick={() => setEditing(false)}>
                                        Cancel
                                    </Button>
                                </FormActions>
                            </>
                        )}
                    </Form>
                )}
            </SlideOver>
        </AppLayout>
    );
}
