import { SupplierFields } from '@/components/CatalogFields';
import PageForm from '@/components/PageForm';
import { PageHeader } from '@/components/ui';
import AppLayout from '@/layouts/AppLayout';

export default function Create() {
    return (
        <AppLayout title="Add supplier">
            <PageHeader title="Add supplier" />
            <PageForm
                action="/suppliers"
                method="post"
                submitLabel="Add supplier"
                cancelHref="/suppliers"
                draftKey="suppliers:new"
            >
                {(errors) => <SupplierFields errors={errors} />}
            </PageForm>
        </AppLayout>
    );
}
