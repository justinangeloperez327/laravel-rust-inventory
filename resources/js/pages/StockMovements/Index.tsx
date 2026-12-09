import { Form } from '@inertiajs/react';

import MovementTable from '@/components/MovementTable';
import Pagination from '@/components/Pagination';
import { Button, Card, DownloadLink, PageHeader, SelectField } from '@/components/ui';
import AppLayout from '@/layouts/AppLayout';
import { movementLabels } from '@/lib/format';
import type { Location, MovementType, Paginated, Product, StockMovement } from '@/types';

interface Filters {
    product_id: number | null;
    location_id: number | null;
    type: MovementType | null;
}

interface Props {
    movements: Paginated<StockMovement>;
    filters: Filters;
    products: Product[];
    locations: Location[];
}

function exportUrl(filters: Filters): string {
    const query = new URLSearchParams();

    for (const [key, value] of Object.entries(filters)) {
        if (value !== null) {
            query.set(key, String(value));
        }
    }

    const search = query.toString();

    return search ? `/stock-movements/export?${search}` : '/stock-movements/export';
}

export default function Index({ movements, filters, products, locations }: Props) {
    return (
        <AppLayout title="Stock movements">
            <PageHeader
                title="Stock movements"
                description="Every change to stock, newest first. Movements can't be edited; correct mistakes with an adjustment."
                actions={<DownloadLink href={exportUrl(filters)}>Export CSV</DownloadLink>}
            />
            <Card>
                <Form
                    action="/stock-movements"
                    method="get"
                    className="grid grid-cols-1 items-end gap-3 border-b border-zinc-200 p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_auto]"
                >
                    <SelectField label="Product" name="product_id" defaultValue={filters.product_id ?? ''}>
                        <option value="">All products</option>
                        {products.map((product) => (
                            <option key={product.id} value={product.id}>
                                {product.name} ({product.sku})
                            </option>
                        ))}
                    </SelectField>
                    <SelectField label="Location" name="location_id" defaultValue={filters.location_id ?? ''}>
                        <option value="">All locations</option>
                        {locations.map((location) => (
                            <option key={location.id} value={location.id}>
                                {location.name}
                            </option>
                        ))}
                    </SelectField>
                    <SelectField label="Type" name="type" defaultValue={filters.type ?? ''}>
                        <option value="">All types</option>
                        {(Object.keys(movementLabels) as MovementType[]).map((type) => (
                            <option key={type} value={type}>
                                {movementLabels[type]}
                            </option>
                        ))}
                    </SelectField>
                    <Button type="submit" variant="secondary">
                        Filter
                    </Button>
                </Form>
                <MovementTable movements={movements.data} />
                <Pagination page={movements} />
            </Card>
        </AppLayout>
    );
}
