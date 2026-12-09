import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';

import { Button, buttonClass } from '@/components/ui';

interface Props {
    error: {
        status: number;
        message: string;
    };
}

const headlines: Record<number, { title: string; body: string }> = {
    403: {
        title: "You don't have access to this page",
        body: 'Your role doesn’t include this. Ask an administrator if you need it.',
    },
    404: {
        title: "We couldn't find that page",
        body: 'It may have been deleted, or the link may be out of date. Start again from the dashboard.',
    },
    419: {
        title: 'This page expired',
        body: 'You were away for a while. Reload the page and try again; nothing was saved.',
    },
    429: {
        title: 'Too many requests',
        body: 'Wait a minute, then try again.',
    },
};

const serverError = {
    title: 'Something went wrong on our side',
    body: 'Your last change may not have been saved. Try again in a moment. If it keeps happening, copy the error details and send them to your administrator.',
};

export default function Error({ error }: Props) {
    const copy = headlines[error.status] ?? serverError;
    const [copied, setCopied] = useState(false);

    async function copyDetails() {
        await navigator.clipboard.writeText(
            `Error ${error.status} at ${window.location.href} on ${new Date().toISOString()}: ${error.message}`,
        );
        setCopied(true);
    }

    return (
        <>
            <Head title={copy.title} />
            <main className="flex min-h-screen items-center justify-center px-4 py-12">
                <div className="max-w-md">
                    <p className="text-sm text-zinc-600 tabular-nums">Error {error.status}</p>
                    <h1 className="mt-2 text-2xl leading-tight font-semibold tracking-tight text-zinc-900">
                        {copy.title}
                    </h1>
                    <p className="mt-2 text-sm text-zinc-600">{copy.body}</p>
                    <div className="mt-6 flex flex-wrap gap-2">
                        <Link href="/" className={buttonClass('primary')}>
                            Go to the dashboard
                        </Link>
                        {error.status >= 500 && (
                            <Button variant="secondary" onClick={copyDetails}>
                                {copied ? 'Copied' : 'Copy error details'}
                            </Button>
                        )}
                    </div>
                </div>
            </main>
        </>
    );
}
