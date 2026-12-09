import { StockActionForm, stockActions } from '@/components/StockFields';
import { ButtonLink, Card, formWidth, PageHeader } from '@/components/ui';
import AppLayout from '@/layouts/AppLayout';
import type { Location, ProductOption } from '@/types';

interface Props {
    products: ProductOption[];
    locations: Location[];
    defaults: { product_id: number | null; location_id: number | null };
}

const config = stockActions.adjustment;

export default function Create({ products, locations, defaults }: Props) {
    return (
        <AppLayout title={config.title}>
            <PageHeader title={config.title} description={config.description} />
            <Card className={formWidth}>
                <StockActionForm
                    kind="adjustment"
                    products={products}
                    locations={locations}
                    defaults={defaults}
                    cancel={
                        <ButtonLink href="/stock-movements" variant="ghost">
                            Cancel
                        </ButtonLink>
                    }
                />
            </Card>
        </AppLayout>
    );
}
