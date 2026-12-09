import { ProductFields } from '@/components/CatalogFields';
import PageForm from '@/components/PageForm';
import { PageHeader } from '@/components/ui';
import AppLayout from '@/layouts/AppLayout';
import type { Category, Supplier } from '@/types';

export default function Create({ categories, suppliers }: { categories: Category[]; suppliers: Supplier[] }) {
    return (
        <AppLayout title="Add product">
            <PageHeader
                title="Add product"
                description="Stock starts at zero. Receive stock once the product is saved."
            />
            <PageForm
                action="/products"
                method="post"
                submitLabel="Add product"
                cancelHref="/products"
                draftKey="products:new"
            >
                {(errors) => <ProductFields categories={categories} suppliers={suppliers} errors={errors} />}
            </PageForm>
        </AppLayout>
    );
}
