import { Form } from '@inertiajs/react';

import { Button, ButtonLink, Card, FormActions, PageHeader } from '@/components/ui';
import AppLayout from '@/layouts/AppLayout';
import UserFields from '@/components/UserFields';

export default function Create() {
    return (
        <AppLayout title="Add user">
            <PageHeader title="Add user" />
            <Card className="max-w-3xl">
                <Form action="/users" method="post">
                    {({ errors, processing }) => (
                        <>
                            <UserFields errors={errors} />
                            <FormActions>
                                <Button type="submit" disabled={processing}>
                                    Add user
                                </Button>
                                <ButtonLink href="/users" variant="ghost">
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
