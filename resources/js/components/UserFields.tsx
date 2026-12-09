import { Checkbox, FormBody, SelectField, TextField } from '@/components/ui';
import { roleLabels } from '@/lib/format';
import type { Role, User } from '@/types';

const roleHints: Record<Role, string> = {
    admin: 'Everything, including managing users.',
    manager: 'Catalog, stock adjustments and purchasing.',
    staff: 'View stock, receive, issue and transfer.',
};

export default function UserFields({ user, errors }: { user?: User; errors: Record<string, string | undefined> }) {
    return (
        <FormBody>
            <TextField
                label="Name"
                name="name"
                defaultValue={user?.name}
                required
                autoComplete="off"
                error={errors.name}
            />
            <TextField
                label="Email"
                name="email"
                type="email"
                defaultValue={user?.email}
                required
                error={errors.email}
            />
            <SelectField
                label="Role"
                name="role"
                defaultValue={user?.role ?? 'staff'}
                error={errors.role}
                className="sm:col-span-2"
            >
                {(Object.keys(roleLabels) as Role[]).map((role) => (
                    <option key={role} value={role}>
                        {roleLabels[role]} — {roleHints[role]}
                    </option>
                ))}
            </SelectField>
            <TextField
                label={user ? 'New password' : 'Password'}
                name="password"
                type="password"
                autoComplete="new-password"
                required={!user}
                optional={Boolean(user)}
                hint={user ? 'Leave blank to keep the current password.' : 'At least 8 characters.'}
                error={errors.password}
            />
            <TextField
                label="Confirm password"
                name="password_confirmation"
                type="password"
                autoComplete="new-password"
                required={!user}
                optional={Boolean(user)}
                requiredMessage="Repeat the password."
            />
            {user && (
                <div className="sm:col-span-2">
                    <Checkbox
                        label="Active"
                        hint="Deactivated users are signed out and can't sign in."
                        name="active"
                        defaultChecked={!user.deactivated_at}
                    />
                    {errors.active && <p className="mt-1 text-sm text-red-700">{errors.active}</p>}
                </div>
            )}
        </FormBody>
    );
}
