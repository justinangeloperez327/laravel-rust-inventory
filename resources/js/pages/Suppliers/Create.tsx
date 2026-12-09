import { Form } from '@inertiajs/react';

import { SupplierFields } from '@/components/CatalogFields';
import { Button, ButtonLink, Card, FormActions, PageHeader } from '@/components/ui';
import AppLayout from '@/layouts/AppLayout';

export default function Create() {
    return (
        <AppLayout title="Add supplier">
            <PageHeader title="Add supplier" />
            <Card className="max-w-3xl">
                <Form action="/suppliers" method="post">
                    {({ errors, processing }) => (
                        <>
                            <SupplierFields errors={errors} />
                            <FormActions>
                                <Button type="submit" disabled={processing}>
                                    Add supplier
                                </Button>
                                <ButtonLink href="/suppliers" variant="ghost">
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
