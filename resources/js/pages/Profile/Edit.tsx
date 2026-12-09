import { Form } from '@inertiajs/react';

import { Button, Card, FormActions, PageHeader, TextField } from '@/components/ui';
import AppLayout from '@/layouts/AppLayout';
import type { User } from '@/types';

const sections = [
    { id: 'details', label: 'Details' },
    { id: 'password', label: 'Password' },
];

export default function Edit({ user }: { user: User }) {
    return (
        <AppLayout title="Profile">
            <PageHeader title="Profile" description="Your name, email address and password." />

            <div className="grid grid-cols-1 gap-6 md:grid-cols-[12rem_minmax(0,40rem)]">
                <nav aria-label="Profile sections" className="md:sticky md:top-4 md:self-start">
                    <ul className="flex gap-2 md:flex-col md:gap-1">
                        {sections.map((section) => (
                            <li key={section.id}>
                                <a
                                    href={`#${section.id}`}
                                    className="flex min-h-9 items-center rounded-md px-3 text-sm font-medium text-zinc-700 hover:bg-zinc-100 pointer-coarse:min-h-11"
                                >
                                    {section.label}
                                </a>
                            </li>
                        ))}
                    </ul>
                </nav>

                <div className="flex flex-col gap-6">
                    <section id="details" className="scroll-mt-4">
                        <Card title="Details">
                            <Form action="/profile" method="put" noValidate options={{ preserveScroll: true }}>
                                {({ errors, processing }) => (
                                    <>
                                        <div className="grid grid-cols-1 gap-4 p-4">
                                            <TextField
                                                label="Name"
                                                name="name"
                                                defaultValue={user.name}
                                                required
                                                autoComplete="name"
                                                error={errors.name}
                                            />
                                            <TextField
                                                label="Email address"
                                                name="email"
                                                type="email"
                                                defaultValue={user.email}
                                                required
                                                autoComplete="email"
                                                hint="You log in with this address."
                                                error={errors.email}
                                            />
                                        </div>
                                        <FormActions>
                                            <Button type="submit" disabled={processing} aria-busy={processing}>
                                                {processing ? 'Saving…' : 'Save details'}
                                            </Button>
                                        </FormActions>
                                    </>
                                )}
                            </Form>
                        </Card>
                    </section>

                    <section id="password" className="scroll-mt-4">
                        <Card title="Password">
                            <Form
                                action="/password"
                                method="put"
                                noValidate
                                options={{ preserveScroll: true }}
                                resetOnSuccess
                                resetOnError
                            >
                                {({ errors, processing }) => (
                                    <>
                                        <div className="grid grid-cols-1 gap-4 p-4">
                                            <TextField
                                                label="Current password"
                                                name="current_password"
                                                type="password"
                                                autoComplete="current-password"
                                                required
                                                error={errors.current_password}
                                            />
                                            <TextField
                                                label="New password"
                                                name="password"
                                                type="password"
                                                autoComplete="new-password"
                                                required
                                                minLength={8}
                                                hint="At least 8 characters."
                                                error={errors.password}
                                            />
                                            <TextField
                                                label="Repeat new password"
                                                name="password_confirmation"
                                                type="password"
                                                autoComplete="new-password"
                                                required
                                                requiredMessage="Repeat the new password."
                                            />
                                        </div>
                                        <FormActions>
                                            <Button type="submit" disabled={processing} aria-busy={processing}>
                                                {processing ? 'Saving…' : 'Change password'}
                                            </Button>
                                        </FormActions>
                                    </>
                                )}
                            </Form>
                        </Card>
                    </section>
                </div>
            </div>
        </AppLayout>
    );
}
