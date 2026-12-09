import PageForm from '@/components/PageForm';
import { PageHeader } from '@/components/ui';
import UserFields from '@/components/UserFields';
import AppLayout from '@/layouts/AppLayout';

export default function Create() {
    return (
        <AppLayout title="Add user">
            <PageHeader
                title="Add user"
                description="Share the password with them directly. They can change it from their profile."
            />
            <PageForm action="/users" method="post" submitLabel="Add user" cancelHref="/users">
                {(errors) => <UserFields errors={errors} />}
            </PageForm>
        </AppLayout>
    );
}
