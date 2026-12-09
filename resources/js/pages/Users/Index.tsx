import { Form } from '@inertiajs/react';

import Pagination from '@/components/Pagination';
import {
    Badge,
    Button,
    ButtonLink,
    Card,
    EmptyRow,
    PageHeader,
    Table,
    Td,
    TextField,
    TextLink,
    Th,
} from '@/components/ui';
import AppLayout from '@/layouts/AppLayout';
import { formatDate, roleLabels } from '@/lib/format';
import type { Paginated, User } from '@/types';

interface Props {
    users: Paginated<User>;
    filters: { search: string };
}

export default function Index({ users, filters }: Props) {
    return (
        <AppLayout title="Users">
            <PageHeader
                title="Users"
                description="Who can sign in, and what they can do."
                actions={<ButtonLink href="/users/create">Add user</ButtonLink>}
            />

            <Card>
                <Form
                    action="/users"
                    method="get"
                    options={{ preserveState: true }}
                    className="flex flex-wrap items-end gap-3 border-b border-zinc-200 p-4"
                >
                    <TextField
                        label="Search"
                        name="search"
                        defaultValue={filters.search}
                        placeholder="Name or email"
                        className="w-full sm:w-72"
                    />
                    <Button type="submit" variant="secondary">
                        Search
                    </Button>
                </Form>
                <Table>
                    <thead>
                        <tr>
                            <Th>Name</Th>
                            <Th>Role</Th>
                            <Th>Status</Th>
                            <Th>Added</Th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.data.map((user) => (
                            <tr key={user.id}>
                                <Td>
                                    <TextLink href={`/users/${user.id}/edit`}>{user.name}</TextLink>
                                    <div className="text-xs text-zinc-500">{user.email}</div>
                                </Td>
                                <Td>{roleLabels[user.role]}</Td>
                                <Td>
                                    {user.deactivated_at ? (
                                        <Badge tone="red">Deactivated</Badge>
                                    ) : (
                                        <Badge tone="green">Active</Badge>
                                    )}
                                </Td>
                                <Td className="text-zinc-600">{formatDate(user.created_at)}</Td>
                            </tr>
                        ))}
                        {users.data.length === 0 && <EmptyRow colSpan={4}>No users match “{filters.search}”.</EmptyRow>}
                    </tbody>
                </Table>
                <Pagination page={users} />
            </Card>
        </AppLayout>
    );
}
