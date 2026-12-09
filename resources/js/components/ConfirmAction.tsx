import { router } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useState } from 'react';

import { Button } from '@/components/ui';

interface Props {
    href: string;
    method: 'post' | 'delete';
    confirm: string;
    variant?: 'primary' | 'secondary' | 'danger';
    children: ReactNode;
}

/** A button that asks before sending a request that can't be undone. */
export default function ConfirmAction({ href, method, confirm, variant = 'danger', children }: Props) {
    const [processing, setProcessing] = useState(false);

    function run() {
        if (!window.confirm(confirm)) {
            return;
        }

        router.visit(href, {
            method,
            preserveScroll: true,
            onStart: () => setProcessing(true),
            onFinish: () => setProcessing(false),
        });
    }

    return (
        <Button variant={variant} onClick={run} disabled={processing}>
            {children}
        </Button>
    );
}
