import { Form } from '@inertiajs/react';

import { ProductFields } from '@/components/CatalogFields';
import { Button, ButtonLink, Card, FormActions, PageHeader } from '@/components/ui';
import AppLayout from '@/layouts/AppLayout';
import type { Category, Supplier } from '@/types';

export default function Create({ categories, suppliers }: { categories: Category[]; suppliers: Supplier[] }) {
    return (
        <AppLayout title="Add product">
            <PageHeader title="Add product" />
            <Card className="max-w-3xl">
                <Form action="/products" method="post">
                    {({ errors, processing }) => (
                        <>
                            <ProductFields categories={categories} suppliers={suppliers} errors={errors} />
                            <FormActions>
                                <Button type="submit" disabled={processing}>
                                    Add product
                                </Button>
                                <ButtonLink href="/products" variant="ghost">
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
