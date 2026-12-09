import { ProductFields } from '@/components/CatalogFields';
import PageForm from '@/components/PageForm';
import { PageHeader } from '@/components/ui';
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
            <PageForm
                action={`/products/${product.id}`}
                method="put"
                submitLabel="Save product"
                cancelHref={`/products/${product.id}`}
                draftKey={`products:${product.id}`}
            >
                {(errors) => (
                    <ProductFields product={product} categories={categories} suppliers={suppliers} errors={errors} />
                )}
            </PageForm>
        </AppLayout>
    );
}
