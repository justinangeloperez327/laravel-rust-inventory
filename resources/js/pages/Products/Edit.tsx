import { Form } from '@inertiajs/react';

import { ProductFields } from '@/components/CatalogFields';
import { Button, ButtonLink, Card, FormActions, PageHeader } from '@/components/ui';
import AppLayout from '@/layouts/AppLayout';
import type { Category, Product, Supplier } from '@/types';

export default function Edit({
    product,
    categories,
    suppliers,
}: {
    product: Product;
    categories: Category[];
    suppliers: Supplier[];
}) {
    return (
        <AppLayout title={`Edit ${product.name}`}>
            <PageHeader title={`Edit ${product.name}`} />
            <Card className="max-w-3xl">
                <Form action={`/products/${product.id}`} method="put">
                    {({ errors, processing }) => (
                        <>
                            <ProductFields
                                product={product}
                                categories={categories}
                                suppliers={suppliers}
                                errors={errors}
                            />
                            <FormActions>
                                <Button type="submit" disabled={processing}>
                                    Save product
                                </Button>
                                <ButtonLink href={`/products/${product.id}`} variant="ghost">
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
