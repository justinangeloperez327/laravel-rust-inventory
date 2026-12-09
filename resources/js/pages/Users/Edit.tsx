import { Form } from '@inertiajs/react';

import { Button, ButtonLink, Card, FormActions, PageHeader } from '@/components/ui';
import AppLayout from '@/layouts/AppLayout';
import UserFields from '@/components/UserFields';
import type { User } from '@/types';

export default function Edit({ user }: { user: User }) {
    return (
        <AppLayout title={`Edit ${user.name}`}>
            <PageHeader title={`Edit ${user.name}`} />
            <Card className="max-w-3xl">
                <Form action={`/users/${user.id}`} method="put" resetOnSuccess={['password', 'password_confirmation']}>
                    {({ errors, processing }) => (
                        <>
                            <UserFields user={user} errors={errors} />
                            <FormActions>
                                <Button type="submit" disabled={processing}>
                                    Save user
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
