import { Form } from '@inertiajs/react';

import { LocationFields } from '@/components/CatalogFields';
import { Button, ButtonLink, Card, FormActions, PageHeader } from '@/components/ui';
import AppLayout from '@/layouts/AppLayout';

export default function Create() {
    return (
        <AppLayout title="Add location">
            <PageHeader title="Add location" />
            <Card className="max-w-3xl">
                <Form action="/locations" method="post">
                    {({ errors, processing }) => (
                        <>
                            <LocationFields errors={errors} />
                            <FormActions>
                                <Button type="submit" disabled={processing}>
                                    Add location
                                </Button>
                                <ButtonLink href="/locations" variant="ghost">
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
