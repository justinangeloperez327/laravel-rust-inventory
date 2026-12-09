import PageForm from '@/components/PageForm';
import { PageHeader } from '@/components/ui';
import UserFields from '@/components/UserFields';
import AppLayout from '@/layouts/AppLayout';
import type { User } from '@/types';

export default function Edit({ user }: { user: User }) {
    return (
        <AppLayout title={`Edit ${user.name}`}>
            <PageHeader title={`Edit ${user.name}`} />
            <PageForm
                action={`/users/${user.id}`}
                method="put"
                submitLabel="Save user"
                cancelHref="/users"
                resetOnSuccess={['password', 'password_confirmation']}
            >
                {(errors) => <UserFields user={user} errors={errors} />}
            </PageForm>
        </AppLayout>
    );
}
