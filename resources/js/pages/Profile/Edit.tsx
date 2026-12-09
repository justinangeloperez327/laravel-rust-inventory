import { Form } from '@inertiajs/react';

import { Button, Card, FormActions, FormBody, PageHeader, TextField } from '@/components/ui';
import AppLayout from '@/layouts/AppLayout';
import type { User } from '@/types';

export default function Edit({ user }: { user: User }) {
    return (
        <AppLayout title="Profile">
            <PageHeader title="Profile" description="Your name, email address and password." />

            <div className="flex max-w-3xl flex-col gap-6">
                <Card title="Details">
                    <Form action="/profile" method="put" options={{ preserveScroll: true }}>
                        {({ errors, processing }) => (
                            <>
                                <FormBody>
                                    <TextField
                                        label="Name"
                                        name="name"
                                        defaultValue={user.name}
                                        required
                                        error={errors.name}
                                    />
                                    <TextField
                                        label="Email"
                                        name="email"
                                        type="email"
                                        defaultValue={user.email}
                                        required
                                        error={errors.email}
                                    />
                                </FormBody>
                                <FormActions>
                                    <Button type="submit" disabled={processing}>
                                        Save profile
                                    </Button>
                                </FormActions>
                            </>
                        )}
                    </Form>
                </Card>

                <Card title="Password">
                    <Form
                        action="/password"
                        method="put"
                        options={{ preserveScroll: true }}
                        resetOnSuccess
                        resetOnError
                    >
                        {({ errors, processing }) => (
                            <>
                                <FormBody>
                                    <TextField
                                        label="Current password"
                                        name="current_password"
                                        type="password"
                                        autoComplete="current-password"
                                        required
                                        error={errors.current_password}
                                        className="sm:col-span-2"
                                    />
                                    <TextField
                                        label="New password"
                                        name="password"
                                        type="password"
                                        autoComplete="new-password"
                                        required
                                        error={errors.password}
                                    />
                                    <TextField
                                        label="Confirm new password"
                                        name="password_confirmation"
                                        type="password"
                                        autoComplete="new-password"
                                        required
                                    />
                                </FormBody>
                                <FormActions>
                                    <Button type="submit" disabled={processing}>
                                        Change password
                                    </Button>
                                </FormActions>
                            </>
                        )}
                    </Form>
                </Card>
            </div>
        </AppLayout>
    );
}
