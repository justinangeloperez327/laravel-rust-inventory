import { Form } from '@inertiajs/react';

import { LocationFields } from '@/components/CatalogFields';
import { Button, ButtonLink, Card, FormActions, PageHeader } from '@/components/ui';
import AppLayout from '@/layouts/AppLayout';
import type { Location } from '@/types';

export default function Edit({ location }: { location: Location }) {
    return (
        <AppLayout title={`Edit ${location.name}`}>
            <PageHeader title={`Edit ${location.name}`} />
            <Card className="max-w-3xl">
                <Form action={`/locations/${location.id}`} method="put">
                    {({ errors, processing }) => (
                        <>
                            <LocationFields location={location} errors={errors} />
                            <FormActions>
                                <Button type="submit" disabled={processing}>
                                    Save location
                                </Button>
                                <ButtonLink href={`/locations/${location.id}`} variant="ghost">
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
