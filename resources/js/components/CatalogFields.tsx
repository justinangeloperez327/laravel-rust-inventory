import { FormBody, SelectField, TextAreaField, TextField } from '@/components/ui';
import type { Category, Location, Product, Supplier } from '@/types';

type Errors = Record<string, string | undefined>;

export function CategoryFields({ category, errors }: { category?: Category; errors: Errors }) {
    return (
        <div className="grid grid-cols-1 gap-4 p-4">
            <TextField
                label="Name"
                name="name"
                defaultValue={category?.name}
                required
                maxLength={255}
                error={errors.name}
            />
            <TextAreaField
                label="Description"
                name="description"
                optional
                defaultValue={category?.description ?? ''}
                error={errors.description}
            />
        </div>
    );
}

export function LocationFields({ location, errors }: { location?: Location; errors: Errors }) {
    return (
        <div className="grid grid-cols-1 gap-4 p-4">
            <TextField
                label="Code"
                name="code"
                defaultValue={location?.code}
                required
                maxLength={20}
                placeholder="WH-2"
                hint="Short and unique. Letters, numbers, dashes and underscores."
                error={errors.code}
            />
            <TextField
                label="Name"
                name="name"
                defaultValue={location?.name}
                required
                maxLength={255}
                error={errors.name}
            />
            <TextAreaField
                label="Address"
                name="address"
                optional
                defaultValue={location?.address ?? ''}
                error={errors.address}
            />
        </div>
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
                maxLength={255}
                error={errors.name}
                className="sm:col-span-2"
            />
            <TextField
                label="Contact name"
                name="contact_name"
                optional
                autoComplete="off"
                defaultValue={supplier?.contact_name ?? ''}
                error={errors.contact_name}
            />
            <TextField
                label="Email"
                name="email"
                type="email"
                optional
                placeholder="orders@supplier.com"
                defaultValue={supplier?.email ?? ''}
                error={errors.email}
            />
            <TextField
                label="Phone"
                name="phone"
                type="tel"
                optional
                defaultValue={supplier?.phone ?? ''}
                error={errors.phone}
            />
            <TextAreaField
                label="Address"
                name="address"
                optional
                defaultValue={supplier?.address ?? ''}
                error={errors.address}
            />
            <TextAreaField
                label="Notes"
                name="notes"
                optional
                defaultValue={supplier?.notes ?? ''}
                error={errors.notes}
                hint="Account numbers, lead times, minimum order values."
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
            <TextField
                label="SKU"
                name="sku"
                defaultValue={product?.sku}
                required
                maxLength={64}
                placeholder="HW-SCR-40"
                error={errors.sku}
            />
            <TextField
                label="Name"
                name="name"
                defaultValue={product?.name}
                required
                maxLength={255}
                error={errors.name}
            />
            <SelectField
                label="Category"
                name="category_id"
                optional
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
                optional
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
                hint="How it's counted: pcs, box, roll, pair."
                error={errors.unit}
            />
            <TextField
                label="Barcode"
                name="barcode"
                optional
                defaultValue={product?.barcode ?? ''}
                maxLength={64}
                error={errors.barcode}
            />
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
                        : 'Values stock until the first receipt.'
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
                optional
                defaultValue={product?.description ?? ''}
                error={errors.description}
                className="sm:col-span-2"
            />
        </FormBody>
    );
}
