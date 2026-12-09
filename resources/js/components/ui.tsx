import { Link } from '@inertiajs/react';
import type { ComponentProps, ReactNode } from 'react';
import { useId } from 'react';

function cx(...classes: (string | false | null | undefined)[]): string {
    return classes.filter(Boolean).join(' ');
}

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost';

const variants: Record<Variant, string> = {
    primary: 'bg-teal-700 text-white hover:bg-teal-800 disabled:bg-teal-700/60',
    secondary: 'border border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-50 disabled:text-zinc-400',
    danger: 'border border-red-200 bg-white text-red-700 hover:bg-red-50 disabled:text-red-300',
    ghost: 'text-zinc-700 hover:bg-zinc-100',
};

const buttonBase =
    'inline-flex min-h-9 items-center justify-center gap-2 rounded-md px-3.5 text-sm font-medium transition-colors disabled:cursor-not-allowed';

export function buttonClass(variant: Variant = 'primary'): string {
    return cx(buttonBase, variants[variant]);
}

/** For downloads, which must be a full browser request rather than an Inertia visit. */
export function DownloadLink({ href, children }: { href: string; children: ReactNode }) {
    return (
        <a href={href} className={buttonClass('secondary')} download>
            {children}
        </a>
    );
}

export function Button({
    variant = 'primary',
    className,
    type = 'button',
    ...props
}: ComponentProps<'button'> & { variant?: Variant }) {
    return <button type={type} className={cx(buttonBase, variants[variant], className)} {...props} />;
}

export function ButtonLink({
    variant = 'primary',
    className,
    ...props
}: ComponentProps<typeof Link> & { variant?: Variant }) {
    return <Link className={cx(buttonBase, variants[variant], className)} {...props} />;
}

export function TextLink({ className, ...props }: ComponentProps<typeof Link>) {
    return <Link className={cx('font-medium text-teal-800 hover:underline', className)} {...props} />;
}

export function PageHeader({
    title,
    description,
    actions,
}: {
    title: ReactNode;
    description?: ReactNode;
    actions?: ReactNode;
}) {
    return (
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
                <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">{title}</h1>
                {description && <p className="mt-1 text-sm text-zinc-600">{description}</p>}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
    );
}

export function Card({
    title,
    actions,
    children,
    className,
}: {
    title?: ReactNode;
    actions?: ReactNode;
    children: ReactNode;
    className?: string;
}) {
    return (
        <section className={cx('rounded-lg border border-zinc-200 bg-white', className)}>
            {(title || actions) && (
                <header className="flex items-center justify-between gap-4 border-b border-zinc-200 px-4 py-3">
                    <h2 className="text-sm font-semibold text-zinc-900">{title}</h2>
                    {actions}
                </header>
            )}
            {children}
        </section>
    );
}

export function Table({ children }: { children: ReactNode }) {
    return (
        <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">{children}</table>
        </div>
    );
}

export function Th({
    children,
    align = 'left',
    className,
}: {
    children?: ReactNode;
    align?: 'left' | 'right';
    className?: string;
}) {
    return (
        <th
            scope="col"
            className={cx(
                'border-b border-zinc-200 bg-zinc-50 px-4 py-2.5 text-xs font-medium tracking-wide whitespace-nowrap text-zinc-600 uppercase',
                align === 'right' && 'text-right',
                className,
            )}
        >
            {children}
        </th>
    );
}

export function Td({
    children,
    align = 'left',
    className,
    colSpan,
}: {
    children?: ReactNode;
    align?: 'left' | 'right';
    className?: string;
    colSpan?: number;
}) {
    return (
        <td
            colSpan={colSpan}
            className={cx(
                'border-b border-zinc-100 px-4 py-3 align-top',
                align === 'right' && 'text-right tabular-nums',
                className,
            )}
        >
            {children}
        </td>
    );
}

export function EmptyRow({ colSpan, children }: { colSpan: number; children: ReactNode }) {
    return (
        <tr>
            <td colSpan={colSpan} className="px-4 py-10 text-center text-sm text-zinc-600">
                {children}
            </td>
        </tr>
    );
}

type Tone = 'neutral' | 'green' | 'amber' | 'red' | 'blue';

const tones: Record<Tone, string> = {
    neutral: 'bg-zinc-100 text-zinc-700',
    green: 'bg-emerald-50 text-emerald-800',
    amber: 'bg-amber-50 text-amber-800',
    red: 'bg-red-50 text-red-700',
    blue: 'bg-sky-50 text-sky-800',
};

export function Badge({ tone = 'neutral', children }: { tone?: Tone; children: ReactNode }) {
    return (
        <span
            className={cx(
                'inline-flex items-center rounded px-2 py-0.5 text-xs font-medium whitespace-nowrap',
                tones[tone],
            )}
        >
            {children}
        </span>
    );
}

export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: ReactNode }) {
    return (
        <div className="rounded-lg border border-zinc-200 bg-white px-4 py-3">
            <dt className="text-sm text-zinc-600">{label}</dt>
            <dd className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">{value}</dd>
            {hint && <dd className="mt-1 text-xs text-zinc-500">{hint}</dd>}
        </div>
    );
}

export function DescriptionList({ items }: { items: [string, ReactNode][] }) {
    return (
        <dl className="grid grid-cols-1 gap-x-6 gap-y-3 px-4 py-4 text-sm sm:grid-cols-2">
            {items.map(([term, detail]) => (
                <div key={term}>
                    <dt className="text-zinc-500">{term}</dt>
                    <dd className="mt-0.5 text-zinc-900">{detail ?? '—'}</dd>
                </div>
            ))}
        </dl>
    );
}

const controlClass =
    'block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-teal-600 focus:outline-none aria-invalid:border-red-500';

interface FieldProps {
    label: string;
    error?: string;
    hint?: ReactNode;
    className?: string;
}

function Field({ label, error, hint, className, id, children }: FieldProps & { id: string; children: ReactNode }) {
    return (
        <div className={className}>
            <label htmlFor={id} className="mb-1 block text-sm font-medium text-zinc-800">
                {label}
            </label>
            {children}
            {hint && !error && <p className="mt-1 text-xs text-zinc-500">{hint}</p>}
            {error && (
                <p id={`${id}-error`} className="mt-1 text-sm text-red-700">
                    {error}
                </p>
            )}
        </div>
    );
}

export function TextField({ label, error, hint, className, ...props }: FieldProps & ComponentProps<'input'>) {
    const id = useId();

    return (
        <Field id={id} label={label} error={error} hint={hint} className={className}>
            <input
                id={id}
                className={controlClass}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? `${id}-error` : undefined}
                {...props}
            />
        </Field>
    );
}

export function TextAreaField({ label, error, hint, className, ...props }: FieldProps & ComponentProps<'textarea'>) {
    const id = useId();

    return (
        <Field id={id} label={label} error={error} hint={hint} className={className}>
            <textarea
                id={id}
                rows={3}
                className={controlClass}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? `${id}-error` : undefined}
                {...props}
            />
        </Field>
    );
}

export function SelectField({
    label,
    error,
    hint,
    className,
    children,
    ...props
}: FieldProps & ComponentProps<'select'>) {
    const id = useId();

    return (
        <Field id={id} label={label} error={error} hint={hint} className={className}>
            <select
                id={id}
                className={controlClass}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? `${id}-error` : undefined}
                {...props}
            >
                {children}
            </select>
        </Field>
    );
}

export function Checkbox({ label, ...props }: { label: string } & ComponentProps<'input'>) {
    return (
        <label className="inline-flex items-center gap-2 text-sm text-zinc-800">
            <input type="checkbox" className="size-4 rounded border-zinc-300 accent-teal-700" {...props} />
            {label}
        </label>
    );
}

export function FormActions({ children }: { children: ReactNode }) {
    return <div className="flex flex-wrap items-center gap-2 border-t border-zinc-200 px-4 py-3">{children}</div>;
}

export function FormBody({ children }: { children: ReactNode }) {
    return <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2">{children}</div>;
}
