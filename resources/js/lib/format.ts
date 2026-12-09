import type { MovementType, PurchaseOrderStatus, Role } from '@/types';

const money = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const count = new Intl.NumberFormat('en-US');
const dateTime = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' });
const date = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' });

export function formatMoney(value: string | number): string {
    return money.format(Number(value));
}

export function formatCount(value: number): string {
    return count.format(value);
}

export function formatSigned(value: number): string {
    return value > 0 ? `+${count.format(value)}` : count.format(value);
}

export function formatDateTime(value: string): string {
    return dateTime.format(new Date(value));
}

export function formatDate(value: string): string {
    return date.format(new Date(value.length === 10 ? `${value}T00:00:00Z` : value));
}

export const movementLabels: Record<MovementType, string> = {
    receipt: 'Receipt',
    issue: 'Issue',
    adjustment: 'Adjustment',
    transfer_in: 'Transfer in',
    transfer_out: 'Transfer out',
    purchase_receipt: 'PO receipt',
};

export const statusLabels: Record<PurchaseOrderStatus, string> = {
    draft: 'Draft',
    ordered: 'Ordered',
    partially_received: 'Partially received',
    received: 'Received',
    cancelled: 'Cancelled',
};

export const roleLabels: Record<Role, string> = {
    admin: 'Admin',
    manager: 'Manager',
    staff: 'Staff',
};

export function purchaseOrderNumber(id: number): string {
    return `PO-${String(id).padStart(5, '0')}`;
}
