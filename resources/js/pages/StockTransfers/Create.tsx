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
        <AppLayout title="Transfer stock">
            <PageHeader title="Transfer stock" description="Move stock from one location to another." />
            <Card className="max-w-3xl">
                <Form action="/stock-transfers" method="post">
                    {({ errors, processing }) => (
                        <>
                            <FormBody>
                                <ProductSelect products={products} defaultValue={defaults.product_id} errors={errors} />
                                <LocationSelect
                                    locations={locations}
                                    name="from_location_id"
                                    label="From"
                                    defaultValue={defaults.location_id}
                                    error={errors.from_location_id}
                                />
                                <LocationSelect
                                    locations={locations}
                                    name="to_location_id"
                                    label="To"
                                    defaultValue={null}
                                    error={errors.to_location_id}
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
                                    label="Reference"
                                    name="reference"
                                    placeholder="Delivery note, invoice, job number"
                                    error={errors.reference}
                                />
                                <TextAreaField label="Note" name="note" error={errors.note} className="sm:col-span-2" />
                            </FormBody>
                            <FormActions>
                                <Button type="submit" disabled={processing}>
                                    {processing ? 'Saving…' : 'Transfer stock'}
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
