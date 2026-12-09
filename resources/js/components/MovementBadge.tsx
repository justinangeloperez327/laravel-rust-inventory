import { Badge } from '@/components/ui';
import { movementLabels } from '@/lib/format';
import type { MovementType, PurchaseOrderStatus } from '@/types';
import { statusLabels } from '@/lib/format';

const movementTones = {
    receipt: 'green',
    purchase_receipt: 'green',
    issue: 'blue',
    adjustment: 'amber',
    transfer_in: 'neutral',
    transfer_out: 'neutral',
} as const;

export function MovementBadge({ type }: { type: MovementType }) {
    return <Badge tone={movementTones[type]}>{movementLabels[type]}</Badge>;
}

const statusTones = {
    draft: 'neutral',
    ordered: 'blue',
    partially_received: 'amber',
    received: 'green',
    cancelled: 'red',
} as const;

export function StatusBadge({ status }: { status: PurchaseOrderStatus }) {
    return <Badge tone={statusTones[status]}>{statusLabels[status]}</Badge>;
}
