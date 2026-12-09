import type { ReactNode } from 'react';

import { MovementBadge } from '@/components/MovementBadge';
import { EmptyRow, Table, Td, TextLink, Th } from '@/components/ui';
import { formatCount, formatDateTime, formatSigned } from '@/lib/format';
import type { StockMovement } from '@/types';

interface Props {
    movements: StockMovement[];
    emptyTitle?: string;
    emptyText?: ReactNode;
    emptyAction?: ReactNode;
    showProduct?: boolean;
    showLocation?: boolean;
}

export default function MovementTable({
    movements,
    showProduct = true,
    showLocation = true,
    emptyTitle = 'No stock movements yet',
    emptyText = 'Every receipt, issue, transfer and adjustment is recorded here, so stock levels can always be traced.',
    emptyAction,
}: Props) {
    const columns = 5 + Number(showProduct) + Number(showLocation);

    return (
        <Table>
            <thead>
                <tr>
                    <Th sorted="descending" className="hidden sm:table-cell">
                        When
                    </Th>
                    <Th>Type</Th>
                    {showProduct && <Th>Product</Th>}
                    {showLocation && <Th className="hidden md:table-cell">Location</Th>}
                    <Th align="right">Change</Th>
                    <Th align="right" className="hidden sm:table-cell">
                        Balance
                    </Th>
                    <Th className="hidden md:table-cell">Reference</Th>
                </tr>
            </thead>
            <tbody>
                {movements.map((movement) => (
                    <tr key={movement.id}>
                        <Td className="hidden whitespace-nowrap text-zinc-600 sm:table-cell">
                            {formatDateTime(movement.created_at)}
                            {movement.user && <div className="text-xs text-zinc-500">{movement.user.name}</div>}
                        </Td>
                        <Td>
                            <MovementBadge type={movement.type} />
                            <div className="mt-1 text-xs whitespace-nowrap text-zinc-500 sm:hidden">
                                {formatDateTime(movement.created_at)}
                            </div>
                        </Td>
                        {showProduct && (
                            <Td>
                                {movement.product && (
                                    <TextLink href={`/products/${movement.product.id}`}>
                                        {movement.product.name}
                                    </TextLink>
                                )}
                                <div className="text-xs whitespace-nowrap text-zinc-500">{movement.product?.sku}</div>
                            </Td>
                        )}
                        {showLocation && <Td className="hidden md:table-cell">{movement.location?.name}</Td>}
                        <Td
                            align="right"
                            className={
                                movement.quantity < 0 ? 'font-medium text-red-700' : 'font-medium text-emerald-700'
                            }
                        >
                            {formatSigned(movement.quantity)}
                        </Td>
                        <Td align="right" className="hidden sm:table-cell">
                            {formatCount(movement.balance_after)}
                        </Td>
                        <Td className="hidden md:table-cell">
                            {movement.purchase_order_id ? (
                                <TextLink href={`/purchase-orders/${movement.purchase_order_id}`}>
                                    {movement.reference}
                                </TextLink>
                            ) : (
                                movement.reference
                            )}
                            {movement.note && <div className="text-xs text-zinc-500">{movement.note}</div>}
                        </Td>
                    </tr>
                ))}
                {movements.length === 0 && (
                    <EmptyRow colSpan={columns} title={emptyTitle} action={emptyAction}>
                        {emptyText}
                    </EmptyRow>
                )}
            </tbody>
        </Table>
    );
}
