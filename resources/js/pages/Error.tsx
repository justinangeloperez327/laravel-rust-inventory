import { Head, Link } from '@inertiajs/react';

interface Props {
    error: {
        status: number;
        message: string;
    };
}

export default function Error({ error }: Props) {
    return (
        <>
            <Head title={`${error.status}`} />
            <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
                <p className="text-5xl font-semibold tracking-tight text-zinc-900 tabular-nums">{error.status}</p>
                <p className="text-sm text-zinc-600">{error.message}</p>
                <Link href="/" className="text-sm font-medium text-teal-800 hover:underline">
                    Go to the dashboard
                </Link>
            </main>
        </>
    );
}
