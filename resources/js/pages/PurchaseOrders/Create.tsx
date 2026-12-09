import PurchaseOrderForm, { blankItem } from '@/components/PurchaseOrderForm';
import { PageHeader } from '@/components/ui';
import AppLayout from '@/layouts/AppLayout';
import type { Location, ProductOption, Supplier } from '@/types';

interface Props {
    products: ProductOption[];
    suppliers: Supplier[];
    locations: Location[];
    defaults: { supplier_id: number | null; reorder: boolean };
    items: { product_id: number; quantity: number; unit_cost: string }[];
}

export default function Create({ products, suppliers, locations, defaults, items }: Props) {
    return (
        <AppLayout title="New purchase order">
            <PageHeader
                title="New purchase order"
                description={
                    defaults.reorder
                        ? "Prefilled with this supplier's low-stock products at their suggested quantities."
                        : 'Saved as a draft. Place the order once it is final.'
                }
            />
            <PurchaseOrderForm
                initial={{
                    supplier_id: defaults.supplier_id ?? '',
                    location_id: locations.length === 1 ? locations[0].id : '',
                    supplier_reference: '',
                    expected_on: '',
                    notes: '',
                    items: items.length > 0 ? items : [{ ...blankItem }],
                }}
                products={products}
                suppliers={suppliers}
                locations={locations}
                action="/purchase-orders"
                method="post"
                submitLabel="Save draft"
                cancelHref="/purchase-orders"
            />
        </AppLayout>
    );
}
