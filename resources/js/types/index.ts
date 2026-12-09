export type Role = 'admin' | 'manager' | 'staff';

export interface User {
    id: number;
    name: string;
    email: string;
    role: Role;
    deactivated_at: string | null;
    created_at: string;
}

export interface Abilities {
    manage_users: boolean;
    manage_catalog: boolean;
    adjust_stock: boolean;
    manage_purchasing: boolean;
}

export interface Category {
    id: number;
    name: string;
    description: string | null;
}

export interface Supplier {
    id: number;
    name: string;
    contact_name: string | null;
    email: string | null;
    phone: string | null;
    address: string | null;
    notes: string | null;
}

export interface Location {
    id: number;
    code: string;
    name: string;
    address: string | null;
}

export interface Product {
    id: number;
    sku: string;
    name: string;
    description: string | null;
    category_id: number | null;
    supplier_id: number | null;
    unit: string;
    barcode: string | null;
    cost_price: string;
    sell_price: string;
    reorder_point: number;
    reorder_quantity: number;
    archived_at: string | null;
}

export interface ProductOption {
    id: number;
    sku: string;
    name: string;
    unit: string;
    cost_price: string;
    supplier_id: number | null;
}

export type MovementType = 'receipt' | 'issue' | 'adjustment' | 'transfer_in' | 'transfer_out' | 'purchase_receipt';

export interface StockMovement {
    id: number;
    product_id: number;
    location_id: number;
    user_id: number | null;
    purchase_order_id: number | null;
    type: MovementType;
    quantity: number;
    balance_after: number;
    unit_cost: string;
    reference: string | null;
    note: string | null;
    created_at: string;
    product?: Product;
    location?: Location;
    user?: User | null;
}

export type PurchaseOrderStatus = 'draft' | 'ordered' | 'partially_received' | 'received' | 'cancelled';

export interface PurchaseOrderItem {
    id: number;
    purchase_order_id: number;
    product_id: number;
    quantity_ordered: number;
    quantity_received: number;
    unit_cost: string;
    product?: Product;
}

export interface PurchaseOrder {
    id: number;
    supplier_id: number;
    location_id: number;
    user_id: number | null;
    status: PurchaseOrderStatus;
    supplier_reference: string | null;
    expected_on: string | null;
    notes: string | null;
    ordered_at: string | null;
    received_at: string | null;
    cancelled_at: string | null;
    created_at: string;
    supplier?: Supplier;
    location?: Location;
    user?: User | null;
    items?: PurchaseOrderItem[];
}

export interface LowStockProduct {
    id: number;
    sku: string;
    name: string;
    unit: string;
    reorder_point: number;
    reorder_quantity: number;
    on_hand: number;
    supplier_id: number | null;
    supplier_name: string | null;
}

export interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

export interface Paginated<T> {
    data: T[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
    links: PaginationLink[];
}
