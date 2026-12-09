import { MovementBadge } from '@/components/MovementBadge';
import { EmptyRow, Table, Td, TextLink, Th } from '@/components/ui';
import { formatCount, formatDateTime, formatSigned } from '@/lib/format';
import type { StockMovement } from '@/types';

interface Props {
    movements: StockMovement[];
    showProduct?: boolean;
    showLocation?: boolean;
}

export default function MovementTable({ movements, showProduct = true, showLocation = true }: Props) {
    const columns = 5 + Number(showProduct) + Number(showLocation);

    return (
        <Table>
            <thead>
                <tr>
                    <Th>When</Th>
                    <Th>Type</Th>
                    {showProduct && <Th>Product</Th>}
                    {showLocation && <Th>Location</Th>}
                    <Th align="right">Change</Th>
                    <Th align="right">Balance</Th>
                    <Th>Reference</Th>
                </tr>
            </thead>
            <tbody>
                {movements.map((movement) => (
                    <tr key={movement.id}>
                        <Td className="whitespace-nowrap text-zinc-600">
                            {formatDateTime(movement.created_at)}
                            {movement.user && <div className="text-xs text-zinc-500">{movement.user.name}</div>}
                        </Td>
                        <Td>
                            <MovementBadge type={movement.type} />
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
                        {showLocation && <Td>{movement.location?.name}</Td>}
                        <Td
                            align="right"
                            className={
                                movement.quantity < 0 ? 'font-medium text-red-700' : 'font-medium text-emerald-700'
                            }
                        >
                            {formatSigned(movement.quantity)}
                        </Td>
                        <Td align="right">{formatCount(movement.balance_after)}</Td>
                        <Td>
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
                {movements.length === 0 && <EmptyRow colSpan={columns}>No stock movements yet.</EmptyRow>}
            </tbody>
        </Table>
    );
}
