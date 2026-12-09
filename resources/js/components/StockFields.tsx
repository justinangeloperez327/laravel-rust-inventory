import { SelectField } from '@/components/ui';
import type { Location, ProductOption } from '@/types';

type Errors = Record<string, string | undefined>;

export function ProductSelect({
    products,
    defaultValue,
    errors,
}: {
    products: ProductOption[];
    defaultValue: number | null;
    errors: Errors;
}) {
    return (
        <SelectField
            label="Product"
            name="product_id"
            defaultValue={defaultValue ?? ''}
            required
            error={errors.product_id}
            className="sm:col-span-2"
        >
            <option value="" disabled>
                Choose a product…
            </option>
            {products.map((product) => (
                <option key={product.id} value={product.id}>
                    {product.name} ({product.sku})
                </option>
            ))}
        </SelectField>
    );
}

export function LocationSelect({
    locations,
    name = 'location_id',
    label = 'Location',
    defaultValue,
    error,
}: {
    locations: Location[];
    name?: string;
    label?: string;
    defaultValue: number | null;
    error?: string;
}) {
    return (
        <SelectField
            label={label}
            name={name}
            defaultValue={defaultValue ?? (locations.length === 1 ? locations[0].id : '')}
            required
            error={error}
        >
            <option value="" disabled>
                Choose a location…
            </option>
            {locations.map((location) => (
                <option key={location.id} value={location.id}>
                    {location.name} ({location.code})
                </option>
            ))}
        </SelectField>
    );
}
