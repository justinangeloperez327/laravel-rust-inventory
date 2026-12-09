import PurchaseOrderForm from '@/components/PurchaseOrderForm';
import { PageHeader } from '@/components/ui';
import AppLayout from '@/layouts/AppLayout';
import type { Location, ProductOption, PurchaseOrder, PurchaseOrderItem, Supplier } from '@/types';

interface Props {
    order: Omit<PurchaseOrder, 'items'> & { items: PurchaseOrderItem[] };
    number: string;
    products: ProductOption[];
    suppliers: Supplier[];
    locations: Location[];
}

export default function Edit({ order, number, products, suppliers, locations }: Props) {
    return (
        <AppLayout title={`Edit ${number}`}>
            <PageHeader title={`Edit ${number}`} description="Draft orders can be changed until they are placed." />
            <PurchaseOrderForm
                initial={{
                    supplier_id: order.supplier_id,
                    location_id: order.location_id,
                    supplier_reference: order.supplier_reference ?? '',
                    expected_on: order.expected_on ?? '',
                    notes: order.notes ?? '',
                    items: order.items.map((item) => ({
                        product_id: item.product_id,
                        quantity: item.quantity_ordered,
                        unit_cost: item.unit_cost,
                    })),
                }}
                products={products}
                suppliers={suppliers}
                locations={locations}
                action={`/purchase-orders/${order.id}`}
                method="put"
                submitLabel="Save draft"
                cancelHref={`/purchase-orders/${order.id}`}
            />
        </AppLayout>
    );
}
