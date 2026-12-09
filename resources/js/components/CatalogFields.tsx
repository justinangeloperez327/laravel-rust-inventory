import { FormBody, SelectField, TextAreaField, TextField } from '@/components/ui';
import type { Category, Location, Product, Supplier } from '@/types';

type Errors = Record<string, string | undefined>;

export function CategoryFields({ category, errors }: { category?: Category; errors: Errors }) {
    return (
        <FormBody>
            <TextField
                label="Name"
                name="name"
                defaultValue={category?.name}
                required
                error={errors.name}
                className="sm:col-span-2"
            />
            <TextAreaField
                label="Description"
                name="description"
                defaultValue={category?.description ?? ''}
                error={errors.description}
                className="sm:col-span-2"
            />
        </FormBody>
    );
}

export function SupplierFields({ supplier, errors }: { supplier?: Supplier; errors: Errors }) {
    return (
        <FormBody>
            <TextField
                label="Name"
                name="name"
                defaultValue={supplier?.name}
                required
                error={errors.name}
                className="sm:col-span-2"
            />
            <TextField
                label="Contact name"
                name="contact_name"
                defaultValue={supplier?.contact_name ?? ''}
                error={errors.contact_name}
            />
            <TextField
                label="Email"
                name="email"
                type="email"
                defaultValue={supplier?.email ?? ''}
                error={errors.email}
            />
            <TextField
                label="Phone"
                name="phone"
                type="tel"
                defaultValue={supplier?.phone ?? ''}
                error={errors.phone}
            />
            <TextAreaField
                label="Address"
                name="address"
                defaultValue={supplier?.address ?? ''}
                error={errors.address}
            />
            <TextAreaField
                label="Notes"
                name="notes"
                defaultValue={supplier?.notes ?? ''}
                error={errors.notes}
                hint="Account numbers, lead times, minimum order values."
                className="sm:col-span-2"
            />
        </FormBody>
    );
}

export function LocationFields({ location, errors }: { location?: Location; errors: Errors }) {
    return (
        <FormBody>
            <TextField
                label="Code"
                name="code"
                defaultValue={location?.code}
                required
                maxLength={20}
                hint="Short and unique, for example WH or STORE-2."
                error={errors.code}
            />
            <TextField label="Name" name="name" defaultValue={location?.name} required error={errors.name} />
            <TextAreaField
                label="Address"
                name="address"
                defaultValue={location?.address ?? ''}
                error={errors.address}
                className="sm:col-span-2"
            />
        </FormBody>
    );
}

export function ProductFields({
    product,
    categories,
    suppliers,
    errors,
}: {
    product?: Product;
    categories: Category[];
    suppliers: Supplier[];
    errors: Errors;
}) {
    return (
        <FormBody>
            <TextField label="SKU" name="sku" defaultValue={product?.sku} required maxLength={64} error={errors.sku} />
            <TextField label="Name" name="name" defaultValue={product?.name} required error={errors.name} />
            <SelectField
                label="Category"
                name="category_id"
                defaultValue={product?.category_id ?? ''}
                error={errors.category_id}
            >
                <option value="">No category</option>
                {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                        {category.name}
                    </option>
                ))}
            </SelectField>
            <SelectField
                label="Supplier"
                name="supplier_id"
                defaultValue={product?.supplier_id ?? ''}
                error={errors.supplier_id}
            >
                <option value="">No supplier</option>
                {suppliers.map((supplier) => (
                    <option key={supplier.id} value={supplier.id}>
                        {supplier.name}
                    </option>
                ))}
            </SelectField>
            <TextField
                label="Unit"
                name="unit"
                defaultValue={product?.unit ?? 'pcs'}
                required
                maxLength={20}
                hint="How it's counted: pcs, box, roll, pair…"
                error={errors.unit}
            />
            <TextField label="Barcode" name="barcode" defaultValue={product?.barcode ?? ''} error={errors.barcode} />
            <TextField
                label="Cost price"
                name="cost_price"
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                defaultValue={product?.cost_price ?? '0.00'}
                required
                hint={
                    product
                        ? 'Receipts update this to the weighted average cost.'
                        : 'Used to value stock until the first receipt.'
                }
                error={errors.cost_price}
            />
            <TextField
                label="Sell price"
                name="sell_price"
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                defaultValue={product?.sell_price ?? '0.00'}
                required
                error={errors.sell_price}
            />
            <TextField
                label="Reorder point"
                name="reorder_point"
                type="number"
                min="0"
                step="1"
                defaultValue={product?.reorder_point ?? 0}
                required
                hint="Flag as low stock at or below this total. 0 turns alerts off."
                error={errors.reorder_point}
            />
            <TextField
                label="Reorder quantity"
                name="reorder_quantity"
                type="number"
                min="0"
                step="1"
                defaultValue={product?.reorder_quantity ?? 0}
                required
                hint="Suggested quantity for purchase orders."
                error={errors.reorder_quantity}
            />
            <TextAreaField
                label="Description"
                name="description"
                defaultValue={product?.description ?? ''}
                error={errors.description}
                className="sm:col-span-2"
            />
        </FormBody>
    );
}
