import ListToolbar from '@/components/ListToolbar';
import MovementTable from '@/components/MovementTable';
import Pagination from '@/components/Pagination';
import { ButtonLink, Card, PageHeader } from '@/components/ui';
import AppLayout from '@/layouts/AppLayout';
import { movementLabels } from '@/lib/format';
import type { Location, MovementType, Paginated, Product, StockMovement } from '@/types';

interface Filters {
    search: string;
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
        if (value !== null && value !== '') {
            query.set(key, String(value));
        }
    }

    const search = query.toString();

    return search ? `/stock-movements/export?${search}` : '/stock-movements/export';
}

export default function Index({ movements, filters, products, locations }: Props) {
    const filtered =
        filters.search !== '' || filters.product_id !== null || filters.location_id !== null || filters.type !== null;

    return (
        <AppLayout title="Stock movements">
            <PageHeader
                title="Stock movements"
                description="Every change to stock, newest first. Movements can't be edited; correct a mistake with an adjustment."
            />
            <Card>
                <ListToolbar
                    action="/stock-movements"
                    searchLabel="Search references and notes"
                    search={filters.search}
                    exportHref={exportUrl(filters)}
                    filters={[
                        {
                            name: 'product_id',
                            label: 'Product',
                            value: filters.product_id,
                            anyLabel: 'All products',
                            options: products.map((product) => ({
                                value: product.id,
                                label: `${product.name} (${product.sku})`,
                            })),
                        },
                        {
                            name: 'location_id',
                            label: 'Location',
                            value: filters.location_id,
                            anyLabel: 'All locations',
                            options: locations.map((location) => ({ value: location.id, label: location.name })),
                        },
                        {
                            name: 'type',
                            label: 'Type',
                            value: filters.type,
                            anyLabel: 'All types',
                            options: (Object.keys(movementLabels) as MovementType[]).map((type) => ({
                                value: type,
                                label: movementLabels[type],
                            })),
                        },
                    ]}
                />
                {filtered ? (
                    <MovementTable
                        movements={movements.data}
                        emptyTitle="No movements match"
                        emptyText="Try a different product, location or type, or a shorter search."
                        emptyAction={
                            <ButtonLink href="/stock-movements" variant="secondary">
                                Clear all filters
                            </ButtonLink>
                        }
                    />
                ) : (
                    <MovementTable
                        movements={movements.data}
                        emptyAction={<ButtonLink href="/stock-receipts/create">Receive stock</ButtonLink>}
                    />
                )}
                <Pagination page={movements} noun="movements" />
            </Card>
        </AppLayout>
    );
}
