import { Form } from '@inertiajs/react';

import { SupplierFields } from '@/components/CatalogFields';
import { Button, ButtonLink, Card, FormActions, PageHeader } from '@/components/ui';
import AppLayout from '@/layouts/AppLayout';
import type { Supplier } from '@/types';

export default function Edit({ supplier }: { supplier: Supplier }) {
    return (
        <AppLayout title={`Edit ${supplier.name}`}>
            <PageHeader title={`Edit ${supplier.name}`} />
            <Card className="max-w-3xl">
                <Form action={`/suppliers/${supplier.id}`} method="put">
                    {({ errors, processing }) => (
                        <>
                            <SupplierFields supplier={supplier} errors={errors} />
                            <FormActions>
                                <Button type="submit" disabled={processing}>
                                    Save supplier
                                </Button>
                                <ButtonLink href={`/suppliers/${supplier.id}`} variant="ghost">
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
