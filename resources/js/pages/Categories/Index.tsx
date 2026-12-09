import { Form, usePage } from '@inertiajs/react';

import ConfirmAction from '@/components/ConfirmAction';
import Pagination from '@/components/Pagination';
import { Button, ButtonLink, Card, EmptyRow, PageHeader, Table, Td, TextField, TextLink, Th } from '@/components/ui';
import AppLayout from '@/layouts/AppLayout';
import { formatCount } from '@/lib/format';
import type { Category, Paginated } from '@/types';

interface Props {
    categories: Paginated<Category & { products_count: number }>;
    filters: { search: string };
}

export default function Index({ categories, filters }: Props) {
    const { can } = usePage().props.auth;

    return (
        <AppLayout title="Categories">
            <PageHeader
                title="Categories"
                description="Group products for browsing and filtering."
                actions={can.manage_catalog && <ButtonLink href="/categories/create">Add category</ButtonLink>}
            />

            <Card>
                <Form
                    action="/categories"
                    method="get"
                    className="flex flex-wrap items-end gap-3 border-b border-zinc-200 p-4"
                >
                    <TextField label="Search" name="search" defaultValue={filters.search} className="w-full sm:w-72" />
                    <Button type="submit" variant="secondary">
                        Search
                    </Button>
                </Form>
                <Table>
                    <thead>
                        <tr>
                            <Th>Name</Th>
                            <Th>Description</Th>
                            <Th align="right">Products</Th>
                            {can.manage_catalog && <Th align="right">Actions</Th>}
                        </tr>
                    </thead>
                    <tbody>
                        {categories.data.map((category) => (
                            <tr key={category.id}>
                                <Td>
                                    <TextLink href={`/products?category_id=${category.id}`}>{category.name}</TextLink>
                                </Td>
                                <Td className="text-zinc-600">{category.description}</Td>
                                <Td align="right">{formatCount(category.products_count)}</Td>
                                {can.manage_catalog && (
                                    <Td align="right">
                                        <div className="flex justify-end gap-2">
                                            <ButtonLink href={`/categories/${category.id}/edit`} variant="secondary">
                                                Edit
                                            </ButtonLink>
                                            <ConfirmAction
                                                href={`/categories/${category.id}`}
                                                method="delete"
                                                confirm={`Delete the category “${category.name}”? Its products stay, without a category.`}
                                            >
                                                Delete
                                            </ConfirmAction>
                                        </div>
                                    </Td>
                                )}
                            </tr>
                        ))}
                        {categories.data.length === 0 && (
                            <EmptyRow colSpan={4}>
                                {filters.search ? `No categories match “${filters.search}”.` : 'No categories yet.'}
                            </EmptyRow>
                        )}
                    </tbody>
                </Table>
                <Pagination page={categories} />
            </Card>
        </AppLayout>
    );
}
