import { Form, Head, usePage } from '@inertiajs/react';

import { Button, Checkbox, TextField } from '@/components/ui';

export default function Login() {
    const { props } = usePage();

    return (
        <>
            <Head title="Log in" />
            <main className="flex min-h-screen items-center justify-center px-4 py-12">
                <div className="w-full max-w-sm">
                    <h1 className="text-center text-xl font-semibold tracking-tight">{props.name}</h1>
                    <p className="mt-1 text-center text-sm text-zinc-600">Log in to manage your stock.</p>

                    {props.status && (
                        <p role="status" className="mt-6 rounded-md bg-teal-50 px-4 py-3 text-sm text-teal-900">
                            {props.status}
                        </p>
                    )}

                    <Form
                        action="/login"
                        method="post"
                        noValidate
                        resetOnError={['password']}
                        className="mt-6 flex flex-col gap-4 rounded-lg border border-zinc-200 bg-white p-6"
                    >
                        {({ errors, processing }) => (
                            <>
                                <TextField
                                    label="Email"
                                    name="email"
                                    type="email"
                                    autoComplete="username"
                                    required
                                    autoFocus
                                    error={errors.email}
                                />
                                <TextField
                                    label="Password"
                                    name="password"
                                    type="password"
                                    autoComplete="current-password"
                                    required
                                    error={errors.password}
                                />
                                <Checkbox label="Remember me" name="remember" />
                                <Button type="submit" disabled={processing} aria-busy={processing} className="w-full">
                                    {processing ? 'Logging in…' : 'Log in'}
                                </Button>
                            </>
                        )}
                    </Form>
                </div>
            </main>
        </>
    );
}
