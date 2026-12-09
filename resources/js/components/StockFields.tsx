import { Form } from '@inertiajs/react';
import type { ReactNode } from 'react';

import { LeaveGuard } from '@/components/overlays';
import { Button, FormActions, SelectField, TextAreaField, TextField, cx } from '@/components/ui';
import type { Location, ProductOption } from '@/types';

const lastLocationKey = 'inventory:last-location';

function rememberedLocation(locations: Location[]): number | '' {
    if (locations.length === 1) {
        return locations[0].id;
    }

    const remembered = Number(typeof window === 'undefined' ? NaN : window.localStorage.getItem(lastLocationKey));

    return locations.some((location) => location.id === remembered) ? remembered : '';
}

export function LocationSelect({
    locations,
    name = 'location_id',
    label = 'Location',
    defaultValue,
    remember = true,
    available,
    requiredMessage,
    error,
}: {
    locations: Location[];
    name?: string;
    label?: string;
    defaultValue: number | null;
    remember?: boolean;
    available?: Record<number, number>;
    requiredMessage?: string;
    error?: string;
}) {
    return (
        <SelectField
            label={label}
            name={name}
            defaultValue={defaultValue ?? (remember ? rememberedLocation(locations) : '')}
            required
            requiredMessage={requiredMessage}
            error={error}
            onChange={(event) => remember && window.localStorage.setItem(lastLocationKey, event.target.value)}
        >
            <option value="" disabled>
                Choose a location…
            </option>
            {locations.map((location) => (
                <option key={location.id} value={location.id}>
                    {location.name} ({location.code}){available && ` — ${available[location.id] ?? 0} on hand`}
                </option>
            ))}
        </SelectField>
    );
}

export type StockAction = 'receipt' | 'issue' | 'transfer' | 'adjustment';

export const stockActions: Record<StockAction, { action: string; title: string; submit: string; description: string }> =
    {
        receipt: {
            action: '/stock-receipts',
            title: 'Receive stock',
            submit: 'Receive stock',
            description: 'Stock arriving without a purchase order: returns, found stock, opening balances.',
        },
        issue: {
            action: '/stock-issues',
            title: 'Issue stock',
            submit: 'Issue stock',
            description: 'Stock leaving: sold, used on a job, or sent out.',
        },
        transfer: {
            action: '/stock-transfers',
            title: 'Transfer stock',
            submit: 'Transfer stock',
            description: 'Move stock from one location to another.',
        },
        adjustment: {
            action: '/stock-adjustments',
            title: 'Adjust stock',
            submit: 'Record adjustment',
            description: 'Correct a count after a stocktake, damage or loss.',
        },
    };

interface Props {
    kind: StockAction;
    locations: Location[];
    /** A fixed product, when the form opens from that product's page. */
    product?: ProductOption;
    /** The products to choose from, when no product is fixed. */
    products?: ProductOption[];
    defaults?: { product_id: number | null; location_id: number | null };
    available?: Record<number, number>;
    compact?: boolean;
    onSuccess?: () => void;
    cancel: ReactNode;
}

/** One form for every kind of stock change; the server decides the movement. */
export function StockActionForm({
    kind,
    locations,
    product,
    products = [],
    defaults,
    available,
    compact,
    onSuccess,
    cancel,
}: Props) {
    const config = stockActions[kind];
    const takesStockOut = kind === 'issue' || kind === 'transfer';

    return (
        <Form action={config.action} method="post" noValidate options={{ preserveScroll: true }} onSuccess={onSuccess}>
            {({ errors, processing, isDirty }) => (
                <>
                    {!compact && <LeaveGuard dirty={isDirty && !processing} />}
                    <div className={cx('grid grid-cols-1 gap-4 p-4', !compact && 'sm:grid-cols-2')}>
                        {product ? (
                            <input type="hidden" name="product_id" value={product.id} />
                        ) : (
                            <SelectField
                                label="Product"
                                name="product_id"
                                defaultValue={defaults?.product_id ?? ''}
                                required
                                error={errors.product_id}
                                className="sm:col-span-2"
                            >
                                <option value="" disabled>
                                    Choose a product…
                                </option>
                                {products.map((option) => (
                                    <option key={option.id} value={option.id}>
                                        {option.name} ({option.sku})
                                    </option>
                                ))}
                            </SelectField>
                        )}
                        {product && errors.product_id && (
                            <p className="text-sm text-red-700 sm:col-span-2">{errors.product_id}</p>
                        )}

                        {kind === 'transfer' ? (
                            <>
                                <LocationSelect
                                    locations={locations}
                                    name="from_location_id"
                                    label="From"
                                    requiredMessage="Choose where the stock comes from."
                                    defaultValue={defaults?.location_id ?? null}
                                    available={available}
                                    error={errors.from_location_id}
                                />
                                <LocationSelect
                                    locations={locations}
                                    name="to_location_id"
                                    label="To"
                                    requiredMessage="Choose where the stock goes."
                                    defaultValue={null}
                                    remember={false}
                                    available={available}
                                    error={errors.to_location_id}
                                />
                            </>
                        ) : (
                            <LocationSelect
                                locations={locations}
                                defaultValue={defaults?.location_id ?? null}
                                available={takesStockOut || kind === 'adjustment' ? available : undefined}
                                error={errors.location_id}
                            />
                        )}

                        {kind === 'adjustment' ? (
                            <TextField
                                label="Change in quantity"
                                name="quantity"
                                type="number"
                                step="1"
                                inputMode="numeric"
                                required
                                hint="Negative removes stock: -3 for three damaged units, 5 for five found."
                                error={errors.quantity}
                            />
                        ) : (
                            <TextField
                                label={product ? `Quantity (${product.unit})` : 'Quantity'}
                                name="quantity"
                                type="number"
                                min="1"
                                step="1"
                                inputMode="numeric"
                                required
                                error={errors.quantity}
                            />
                        )}

                        {kind === 'receipt' && (
                            <TextField
                                label="Unit cost"
                                name="unit_cost"
                                type="number"
                                min="0"
                                step="0.01"
                                inputMode="decimal"
                                optional
                                hint="Leave blank to use the current average cost."
                                error={errors.unit_cost}
                            />
                        )}

                        {kind !== 'adjustment' && (
                            <TextField
                                label="Reference"
                                name="reference"
                                optional
                                hint="A delivery note, invoice or job number."
                                error={errors.reference}
                            />
                        )}

                        {kind === 'adjustment' ? (
                            <TextAreaField
                                label="Reason"
                                name="note"
                                required
                                hint="Kept in the ledger, for example “Stocktake 3 March” or “Water damage”."
                                error={errors.note}
                                className={compact ? undefined : 'sm:col-span-2'}
                            />
                        ) : (
                            <TextAreaField
                                label="Note"
                                name="note"
                                optional
                                error={errors.note}
                                className={compact ? undefined : 'sm:col-span-2'}
                            />
                        )}
                    </div>
                    <FormActions>
                        <Button type="submit" disabled={processing} aria-busy={processing}>
                            {processing ? 'Saving…' : config.submit}
                        </Button>
                        {cancel}
                    </FormActions>
                </>
            )}
        </Form>
    );
}
