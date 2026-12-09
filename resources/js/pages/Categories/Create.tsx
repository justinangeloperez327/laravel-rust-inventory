import { Form } from '@inertiajs/react';

import { CategoryFields } from '@/components/CatalogFields';
import { Button, ButtonLink, Card, FormActions, PageHeader } from '@/components/ui';
import AppLayout from '@/layouts/AppLayout';

export default function Create() {
    return (
        <AppLayout title="Add category">
            <PageHeader title="Add category" />
            <Card className="max-w-3xl">
                <Form action="/categories" method="post">
                    {({ errors, processing }) => (
                        <>
                            <CategoryFields errors={errors} />
                            <FormActions>
                                <Button type="submit" disabled={processing}>
                                    Add category
                                </Button>
                                <ButtonLink href="/categories" variant="ghost">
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
