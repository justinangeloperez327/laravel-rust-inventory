import ListToolbar from '@/components/ListToolbar';
import Pagination from '@/components/Pagination';
import { Badge, ButtonLink, Card, EmptyRow, PageHeader, Table, Td, TextLink, Th } from '@/components/ui';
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
                <ListToolbar action="/users" searchLabel="Search users" search={filters.search} />
                <Table>
                    <thead>
                        <tr>
                            <Th sorted="ascending">Name</Th>
                            <Th>Role</Th>
                            <Th>Status</Th>
                            <Th className="hidden sm:table-cell">Added</Th>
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
                                <Td className="hidden text-zinc-600 sm:table-cell">{formatDate(user.created_at)}</Td>
                            </tr>
                        ))}
                        {users.data.length === 0 && (
                            <EmptyRow
                                colSpan={4}
                                title={`No users match “${filters.search}”`}
                                action={
                                    <ButtonLink href="/users" variant="secondary">
                                        Clear all filters
                                    </ButtonLink>
                                }
                            >
                                Search by name or email address.
                            </EmptyRow>
                        )}
                    </tbody>
                </Table>
                <Pagination page={users} noun="users" />
            </Card>
        </AppLayout>
    );
}
