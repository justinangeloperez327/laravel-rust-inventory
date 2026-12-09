import { Form, usePage } from '@inertiajs/react';
import { useState } from 'react';

import { CategoryFields } from '@/components/CatalogFields';
import ListToolbar from '@/components/ListToolbar';
import { ConfirmAction, SlideOver } from '@/components/overlays';
import Pagination from '@/components/Pagination';
import { Button, ButtonLink, Card, EmptyRow, FormActions, PageHeader, Table, Td, TextLink, Th } from '@/components/ui';
import AppLayout from '@/layouts/AppLayout';
import { formatCount } from '@/lib/format';
import type { Category, Paginated } from '@/types';

interface Props {
    categories: Paginated<Category & { products_count: number }>;
    filters: { search: string };
}

type Editing = Category | 'new' | null;

export default function Index({ categories, filters }: Props) {
    const { can } = usePage().props.auth;
    const [editing, setEditing] = useState<Editing>(null);
    const existing = editing !== null && editing !== 'new' ? editing : undefined;
    const addButton = can.manage_catalog && <Button onClick={() => setEditing('new')}>Add category</Button>;

    return (
        <AppLayout title="Categories">
            <PageHeader
                title="Categories"
                description="Group products for browsing and filtering."
                actions={addButton}
            />

            <Card>
                <ListToolbar action="/categories" searchLabel="Search categories" search={filters.search} />
                <Table>
                    <thead>
                        <tr>
                            <Th sorted="ascending">Name</Th>
                            <Th className="hidden sm:table-cell">Description</Th>
                            <Th align="right">Products</Th>
                            {can.manage_catalog && (
                                <Th align="right">
                                    <span className="sr-only">Actions</span>
                                </Th>
                            )}
                        </tr>
                    </thead>
                    <tbody>
                        {categories.data.map((category) => (
                            <tr key={category.id}>
                                <Td>
                                    <TextLink href={`/products?category_id=${category.id}`}>{category.name}</TextLink>
                                </Td>
                                <Td className="hidden text-zinc-600 sm:table-cell">{category.description}</Td>
                                <Td align="right">{formatCount(category.products_count)}</Td>
                                {can.manage_catalog && (
                                    <Td align="right">
                                        <div className="flex justify-end gap-2">
                                            <Button variant="secondary" onClick={() => setEditing(category)}>
                                                Edit
                                            </Button>
                                            <ConfirmAction
                                                href={`/categories/${category.id}`}
                                                method="delete"
                                                title={`Delete the category ${category.name}?`}
                                                body={
                                                    category.products_count > 0
                                                        ? `Its ${formatCount(category.products_count)} products stay in the catalog, without a category.`
                                                        : 'No products use it.'
                                                }
                                                confirmLabel="Delete category"
                                            >
                                                Delete
                                            </ConfirmAction>
                                        </div>
                                    </Td>
                                )}
                            </tr>
                        ))}
                        {categories.data.length === 0 &&
                            (filters.search ? (
                                <EmptyRow
                                    colSpan={4}
                                    title={`No categories match “${filters.search}”`}
                                    action={
                                        <ButtonLink href="/categories" variant="secondary">
                                            Clear all filters
                                        </ButtonLink>
                                    }
                                >
                                    Check the spelling, or search for part of the name.
                                </EmptyRow>
                            ) : (
                                <EmptyRow colSpan={4} title="No categories yet" action={addButton}>
                                    Categories make long product lists quicker to browse and filter.
                                </EmptyRow>
                            ))}
                    </tbody>
                </Table>
                <Pagination page={categories} noun="categories" />
            </Card>

            <SlideOver
                open={editing !== null}
                onClose={() => setEditing(null)}
                title={existing ? `Edit ${existing.name}` : 'Add category'}
            >
                {editing !== null && (
                    <Form
                        key={existing?.id ?? 'new'}
                        action={existing ? `/categories/${existing.id}` : '/categories'}
                        method={existing ? 'put' : 'post'}
                        noValidate
                        options={{ preserveScroll: true }}
                        onSuccess={() => setEditing(null)}
                    >
                        {({ errors, processing }) => (
                            <>
                                <CategoryFields category={existing} errors={errors} />
                                <FormActions>
                                    <Button type="submit" disabled={processing} aria-busy={processing}>
                                        {processing ? 'Saving…' : existing ? 'Save category' : 'Add category'}
                                    </Button>
                                    <Button variant="ghost" onClick={() => setEditing(null)}>
                                        Cancel
                                    </Button>
                                </FormActions>
                            </>
                        )}
                    </Form>
                )}
            </SlideOver>
        </AppLayout>
    );
}
