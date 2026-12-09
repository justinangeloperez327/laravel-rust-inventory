import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';

import { DraftNotice, LeaveGuard, readDraft, writeDraft } from '@/components/overlays';

import {
    Button,
    ButtonLink,
    Card,
    FormActions,
    FormBody,
    SelectField,
    TextAreaField,
    TextField,
} from '@/components/ui';
import { formatMoney } from '@/lib/format';
import type { Location, ProductOption, Supplier } from '@/types';

export interface DraftItem {
    product_id: number | '';
    quantity: number | '';
    unit_cost: string;
}

export interface PurchaseOrderData {
    supplier_id: number | '';
    location_id: number | '';
    supplier_reference: string;
    expected_on: string;
    notes: string;
    items: DraftItem[];
}

interface Props {
    initial: PurchaseOrderData;
    products: ProductOption[];
    suppliers: Supplier[];
    locations: Location[];
    action: string;
    method: 'post' | 'put';
    submitLabel: string;
    cancelHref: string;
}

const blankItem: DraftItem = { product_id: '', quantity: 1, unit_cost: '0.00' };

function lineTotal(item: DraftItem): number {
    return Number(item.quantity || 0) * Number(item.unit_cost || 0);
}

export default function PurchaseOrderForm({
    initial,
    products,
    suppliers,
    locations,
    action,
    method,
    submitLabel,
    cancelHref,
}: Props) {
    const draftKey = `draft:${method}:${action}`;
    const [draft] = useState(() => readDraft<PurchaseOrderData>(draftKey));
    const [restoredAt, setRestoredAt] = useState(draft?.savedAt ?? null);
    const form = useForm<PurchaseOrderData>(draft?.values ?? initial);
    const { data, setData, errors, processing } = form;
    const fieldErrors = errors as Record<string, string | undefined>;

    const supplierProducts = products.filter((product) => product.supplier_id === data.supplier_id);
    const otherProducts = products.filter((product) => product.supplier_id !== data.supplier_id);
    const total = data.items.reduce((sum, item) => sum + lineTotal(item), 0);

    function updateItem(index: number, changes: Partial<DraftItem>) {
        setData(
            'items',
            data.items.map((item, position) => (position === index ? { ...item, ...changes } : item)),
        );
    }

    function chooseProduct(index: number, value: string) {
        const product = products.find((option) => option.id === Number(value));
        updateItem(index, { product_id: product ? product.id : '', unit_cost: product ? product.cost_price : '0.00' });
    }

    useEffect(() => {
        if (form.isDirty) {
            writeDraft(draftKey, data);
        }
    }, [data, form.isDirty, draftKey]);

    function discardDraft() {
        window.localStorage.removeItem(draftKey);
        form.setData(initial);
        form.setDefaults(initial);
        setRestoredAt(null);
    }

    function submit(event: FormEvent) {
        event.preventDefault();
        form.submit(method, action, { onSuccess: () => window.localStorage.removeItem(draftKey) });
    }

    return (
        <form onSubmit={submit} noValidate className="flex max-w-5xl flex-col gap-6">
            <LeaveGuard dirty={(form.isDirty || restoredAt !== null) && !processing} />
            <Card title="Order">
                <DraftNotice savedAt={restoredAt} onDiscard={discardDraft} />
                <FormBody>
                    <SelectField
                        label="Supplier"
                        requiredMessage="Choose a supplier."
                        value={data.supplier_id}
                        onChange={(event) =>
                            setData('supplier_id', event.target.value ? Number(event.target.value) : '')
                        }
                        required
                        error={errors.supplier_id}
                    >
                        <option value="" disabled>
                            Choose a supplier…
                        </option>
                        {suppliers.map((supplier) => (
                            <option key={supplier.id} value={supplier.id}>
                                {supplier.name}
                            </option>
                        ))}
                    </SelectField>
                    <SelectField
                        label="Deliver to"
                        requiredMessage="Choose where the delivery goes."
                        value={data.location_id}
                        onChange={(event) =>
                            setData('location_id', event.target.value ? Number(event.target.value) : '')
                        }
                        required
                        error={errors.location_id}
                    >
                        <option value="" disabled>
                            Choose a location…
                        </option>
                        {locations.map((location) => (
                            <option key={location.id} value={location.id}>
                                {location.name} ({location.code})
                            </option>
                        ))}
                    </SelectField>
                    <TextField
                        label="Supplier reference"
                        optional
                        value={data.supplier_reference}
                        onChange={(event) => setData('supplier_reference', event.target.value)}
                        hint="Their quote or order number."
                        error={errors.supplier_reference}
                    />
                    <TextField
                        label="Expected delivery"
                        optional
                        type="date"
                        value={data.expected_on}
                        onChange={(event) => setData('expected_on', event.target.value)}
                        error={errors.expected_on}
                    />
                    <TextAreaField
                        label="Notes"
                        optional
                        value={data.notes}
                        onChange={(event) => setData('notes', event.target.value)}
                        error={errors.notes}
                        className="sm:col-span-2"
                    />
                </FormBody>
            </Card>

            <Card
                title="Items"
                actions={<span className="text-sm text-zinc-600 tabular-nums">Total {formatMoney(total)}</span>}
            >
                {fieldErrors.items && <p className="px-4 pt-3 text-sm text-red-700">{fieldErrors.items}</p>}
                <ul className="divide-y divide-zinc-100">
                    {data.items.map((item, index) => (
                        <li
                            key={index}
                            className="grid grid-cols-2 items-start gap-3 px-4 py-3 sm:grid-cols-[3fr_1fr_1fr_auto_auto]"
                        >
                            <SelectField
                                label="Product"
                                requiredMessage="Choose a product for this line."
                                value={item.product_id}
                                onChange={(event) => chooseProduct(index, event.target.value)}
                                required
                                error={fieldErrors[`items.${index}.product_id`]}
                                className="col-span-2 sm:col-span-1"
                            >
                                <option value="" disabled>
                                    Choose a product…
                                </option>
                                {supplierProducts.length > 0 && (
                                    <optgroup label="From this supplier">
                                        {supplierProducts.map((product) => (
                                            <option key={product.id} value={product.id}>
                                                {product.name} ({product.sku})
                                            </option>
                                        ))}
                                    </optgroup>
                                )}
                                <optgroup label={supplierProducts.length > 0 ? 'Other products' : 'Products'}>
                                    {otherProducts.map((product) => (
                                        <option key={product.id} value={product.id}>
                                            {product.name} ({product.sku})
                                        </option>
                                    ))}
                                </optgroup>
                            </SelectField>
                            <TextField
                                label="Quantity"
                                type="number"
                                min="1"
                                step="1"
                                inputMode="numeric"
                                value={item.quantity}
                                onChange={(event) =>
                                    updateItem(index, {
                                        quantity: event.target.value ? Number(event.target.value) : '',
                                    })
                                }
                                required
                                error={fieldErrors[`items.${index}.quantity`]}
                            />
                            <TextField
                                label="Unit cost"
                                type="number"
                                min="0"
                                step="0.01"
                                inputMode="decimal"
                                value={item.unit_cost}
                                onChange={(event) => updateItem(index, { unit_cost: event.target.value })}
                                required
                                error={fieldErrors[`items.${index}.unit_cost`]}
                            />
                            <div className="text-sm sm:pt-8 sm:text-right">
                                <span className="text-zinc-500 sm:hidden">Line total </span>
                                <span className="tabular-nums">{formatMoney(lineTotal(item))}</span>
                            </div>
                            <div className="sm:pt-6">
                                <Button
                                    variant="ghost"
                                    aria-label={`Remove line ${index + 1}`}
                                    className="text-red-700"
                                    onClick={() =>
                                        setData(
                                            'items',
                                            data.items.filter((_, position) => position !== index),
                                        )
                                    }
                                    disabled={data.items.length === 1}
                                >
                                    Remove
                                </Button>
                            </div>
                        </li>
                    ))}
                </ul>
                <div className="border-t border-zinc-200 px-4 py-3">
                    <Button variant="secondary" onClick={() => setData('items', [...data.items, { ...blankItem }])}>
                        Add line
                    </Button>
                </div>
                <FormActions>
                    <Button type="submit" disabled={processing}>
                        {processing ? 'Saving…' : submitLabel}
                    </Button>
                    <ButtonLink href={cancelHref} variant="ghost">
                        Cancel
                    </ButtonLink>
                </FormActions>
            </Card>
        </form>
    );
}

export { blankItem };
