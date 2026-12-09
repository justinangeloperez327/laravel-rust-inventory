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
        <AppLayout title="Adjust stock">
            <PageHeader
                title="Adjust stock"
                description="Correct a count after a stocktake, damage or loss. Use a negative number to remove stock."
            />
            <Card className="max-w-3xl">
                <Form action="/stock-adjustments" method="post">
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
                                    label="Change in quantity"
                                    name="quantity"
                                    type="number"
                                    step="1"
                                    inputMode="numeric"
                                    required
                                    error={errors.quantity}
                                    hint="For example -3 for three damaged units, or 5 for five found."
                                />
                                <TextAreaField
                                    label="Reason"
                                    name="note"
                                    required
                                    error={errors.note}
                                    className="sm:col-span-2"
                                />
                            </FormBody>
                            <FormActions>
                                <Button type="submit" disabled={processing}>
                                    {processing ? 'Saving…' : 'Record adjustment'}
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
