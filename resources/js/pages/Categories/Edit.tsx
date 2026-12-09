import { Form } from '@inertiajs/react';

import { CategoryFields } from '@/components/CatalogFields';
import { Button, ButtonLink, Card, FormActions, PageHeader } from '@/components/ui';
import AppLayout from '@/layouts/AppLayout';
import type { Category } from '@/types';

export default function Edit({ category }: { category: Category }) {
    return (
        <AppLayout title={`Edit ${category.name}`}>
            <PageHeader title={`Edit ${category.name}`} />
            <Card className="max-w-3xl">
                <Form action={`/categories/${category.id}`} method="put">
                    {({ errors, processing }) => (
                        <>
                            <CategoryFields category={category} errors={errors} />
                            <FormActions>
                                <Button type="submit" disabled={processing}>
                                    Save category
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
