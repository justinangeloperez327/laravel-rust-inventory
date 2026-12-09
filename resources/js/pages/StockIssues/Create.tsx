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
        <AppLayout title="Issue stock">
            <PageHeader title="Issue stock" description="Stock leaving: sold, used on a job, sent out." />
            <Card className="max-w-3xl">
                <Form action="/stock-issues" method="post">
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
                                    label="Reference"
                                    name="reference"
                                    placeholder="Delivery note, invoice, job number"
                                    error={errors.reference}
                                />
                                <TextAreaField label="Note" name="note" error={errors.note} className="sm:col-span-2" />
                            </FormBody>
                            <FormActions>
                                <Button type="submit" disabled={processing}>
                                    {processing ? 'Saving…' : 'Issue stock'}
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
