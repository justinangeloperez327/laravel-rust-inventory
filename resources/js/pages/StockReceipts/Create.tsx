import { Form } from '@inertiajs/react';

import { LocationSelect, ProductSelect } from '@/components/StockFields';
import { Button, ButtonLink, Card, FormActions, FormBody, PageHeader, TextAreaField, TextField } from '@/components/ui';
import AppLayout from '@/layouts/AppLayout';
import type { Location, ProductOption } from '@/types';

interface Props {
    products: ProductOption[];
    locations: Location[];
    defaults: { product_id: number | null; location_id: number | null };
}

export default function Create({ products, locations, defaults }: Props) {
    return (
        <AppLayout title="Receive stock">
            <PageHeader
                title="Receive stock"
                description="Stock arriving without a purchase order: returns, found stock, opening balances."
            />
            <Card className="max-w-3xl">
                <Form action="/stock-receipts" method="post">
                    {({ errors, processing }) => (
                        <>
                            <FormBody>
                                <ProductSelect products={products} defaultValue={defaults.product_id} errors={errors} />
                                <LocationSelect
                                    locations={locations}
                                    defaultValue={defaults.location_id}
                                    error={errors.location_id}
                                />
                                <TextField
                                    label="Quantity"
                                    name="quantity"
                                    type="number"
                                    step="1"
                                    min="1"
                                    inputMode="numeric"
                                    required
                                    error={errors.quantity}
                                />
                                <TextField
                                    label="Unit cost"
                                    name="unit_cost"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    inputMode="decimal"
                                    hint="Leave blank to use the current average cost."
                                    error={errors.unit_cost}
                                />
                                <TextField
                                    label="Reference"
                                    name="reference"
                                    placeholder="Delivery note, invoice, job number"
                                    error={errors.reference}
                                />
                                <TextAreaField label="Note" name="note" error={errors.note} className="sm:col-span-2" />
                            </FormBody>
                            <FormActions>
                                <Button type="submit" disabled={processing}>
                                    {processing ? 'Saving…' : 'Receive stock'}
                                </Button>
                                <ButtonLink href="/stock-movements" variant="ghost">
                                    Cancel
                                </ButtonLink>
                            </FormActions>
                        </>
                    )}
                </Form>
            </Card>
        </AppLayout>
    );
}
