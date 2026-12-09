import { SupplierFields } from '@/components/CatalogFields';
import PageForm from '@/components/PageForm';
import { PageHeader } from '@/components/ui';
import AppLayout from '@/layouts/AppLayout';
import type { Supplier } from '@/types';

export default function Edit({ supplier }: { supplier: Supplier }) {
    return (
        <AppLayout title={`Edit ${supplier.name}`}>
            <PageHeader title={`Edit ${supplier.name}`} />
            <PageForm
                action={`/suppliers/${supplier.id}`}
                method="put"
                submitLabel="Save supplier"
                cancelHref={`/suppliers/${supplier.id}`}
                draftKey={`suppliers:${supplier.id}`}
            >
                {(errors) => <SupplierFields supplier={supplier} errors={errors} />}
            </PageForm>
        </AppLayout>
    );
}
