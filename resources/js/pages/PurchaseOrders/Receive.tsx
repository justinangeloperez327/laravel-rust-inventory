import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

import { LeaveGuard } from '@/components/overlays';

import {
    Button,
    ButtonLink,
    Card,
    FormActions,
    formWidth,
    PageHeader,
    Table,
    Td,
    TextAreaField,
    TextField,
    Th,
} from '@/components/ui';
import AppLayout from '@/layouts/AppLayout';
import { formatCount } from '@/lib/format';
import type { Location, Product, PurchaseOrder, PurchaseOrderItem, Supplier } from '@/types';

interface Props {
    order: Omit<PurchaseOrder, 'items'> & {
        supplier: Supplier;
        location: Location;
        items: (PurchaseOrderItem & { product: Product })[];
    };
    number: string;
}

export default function Receive({ order, number }: Props) {
    const outstanding = order.items.filter((item) => item.quantity_received < item.quantity_ordered);
    const form = useForm({
        lines: outstanding.map((item) => ({
            item_id: item.id,
            quantity: (item.quantity_ordered - item.quantity_received) as number | '',
        })),
        note: '',
    });
    const errors = form.errors as Record<string, string | undefined>;

    function setQuantity(index: number, value: string) {
        form.setData(
            'lines',
            form.data.lines.map((line, position) =>
                position === index ? { ...line, quantity: value === '' ? '' : Number(value) } : line,
            ),
        );
    }

    function submit(event: FormEvent) {
        event.preventDefault();
        form.transform((data) => ({ ...data, lines: data.lines.filter((line) => Number(line.quantity) > 0) }));
        form.post(`/purchase-orders/${order.id}/receipts`);
    }

    return (
        <AppLayout title={`Receive ${number}`}>
            <PageHeader
                title={`Receive ${number}`}
                description={`Delivery from ${order.supplier.name} into ${order.location.name}. Enter what actually arrived; anything short stays open on the order.`}
            />
            <form onSubmit={submit} noValidate>
                <LeaveGuard dirty={form.isDirty && !form.processing} />
                <Card className="max-w-4xl">
                    {errors.lines && <p className="px-4 pt-3 text-sm text-red-700">{errors.lines}</p>}
                    <Table>
                        <thead>
                            <tr>
                                <Th>Product</Th>
                                <Th align="right">Ordered</Th>
                                <Th align="right" className="hidden sm:table-cell">
                                    Already received
                                </Th>
                                <Th align="right">Receiving now</Th>
                            </tr>
                        </thead>
                        <tbody>
                            {outstanding.map((item, index) => (
                                <tr key={item.id}>
                                    <Td>
                                        {item.product.name}
                                        <div className="text-xs whitespace-nowrap text-zinc-500">
                                            {item.product.sku}
                                        </div>
                                    </Td>
                                    <Td align="right">{formatCount(item.quantity_ordered)}</Td>
                                    <Td align="right" className="hidden sm:table-cell">
                                        {formatCount(item.quantity_received)}
                                    </Td>
                                    <Td align="right">
                                        <TextField
                                            label={`Quantity of ${item.product.name}`}
                                            hideLabel
                                            className="ml-auto w-28"
                                            type="number"
                                            min="0"
                                            max={item.quantity_ordered - item.quantity_received}
                                            step="1"
                                            inputMode="numeric"
                                            value={form.data.lines[index].quantity}
                                            onChange={(event) => setQuantity(index, event.target.value)}
                                            error={errors[`lines.${index}.quantity`]}
                                        />
                                    </Td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                    <div className={`p-4 ${formWidth}`}>
                        <TextAreaField
                            label="Note"
                            optional
                            value={form.data.note}
                            onChange={(event) => form.setData('note', event.target.value)}
                            hint="Delivery note number, damage, anything worth recording."
                            error={errors.note}
                        />
                    </div>
                    <FormActions>
                        <Button type="submit" disabled={form.processing} aria-busy={form.processing}>
                            {form.processing ? 'Receiving…' : 'Receive into stock'}
                        </Button>
                        <ButtonLink href={`/purchase-orders/${order.id}`} variant="ghost">
                            Cancel
                        </ButtonLink>
                    </FormActions>
                </Card>
            </form>
        </AppLayout>
    );
}
