import { Link, router } from '@inertiajs/react';
import type { ComponentProps, FocusEvent, KeyboardEvent, ReactNode } from 'react';
import { useEffect, useId, useState } from 'react';

export function cx(...classes: (string | false | null | undefined)[]): string {
    return classes.filter(Boolean).join(' ');
}

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost';

const variants: Record<Variant, string> = {
    primary: 'bg-teal-700 text-white hover:bg-teal-800 disabled:bg-teal-700/70',
    secondary: 'border border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-50 disabled:text-zinc-500',
    danger: 'bg-red-700 text-white hover:bg-red-800 disabled:bg-red-700/70',
    ghost: 'text-zinc-700 hover:bg-zinc-100',
};

const buttonBase =
    'inline-flex min-h-9 shrink-0 items-center justify-center gap-2 rounded-md px-4 text-sm font-medium whitespace-nowrap transition-colors duration-150 pointer-coarse:min-h-11 disabled:cursor-wait';

export function buttonClass(variant: Variant = 'primary', className?: string): string {
    return cx(buttonBase, variants[variant], className);
}

export function Button({
    variant = 'primary',
    className,
    type = 'button',
    ...props
}: ComponentProps<'button'> & { variant?: Variant }) {
    return <button type={type} className={buttonClass(variant, className)} {...props} />;
}

export function ButtonLink({
    variant = 'primary',
    className,
    ...props
}: ComponentProps<typeof Link> & { variant?: Variant }) {
    return <Link className={buttonClass(variant, className)} {...props} />;
}

/** For downloads, which must be a full browser request rather than an Inertia visit. */
export function DownloadLink({ href, children }: { href: string; children: ReactNode }) {
    return (
        <a href={href} className={buttonClass('secondary')} download>
            {children}
        </a>
    );
}

export function TextLink({ className, ...props }: ComponentProps<typeof Link>) {
    return (
        <Link className={cx('font-medium text-teal-800 underline-offset-2 hover:underline', className)} {...props} />
    );
}

export function PageHeader({
    title,
    description,
    meta,
    actions,
}: {
    title: ReactNode;
    description?: ReactNode;
    meta?: ReactNode;
    actions?: ReactNode;
}) {
    return (
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
                <h1 className="text-2xl leading-tight font-semibold tracking-tight text-zinc-900">{title}</h1>
                {meta && (
                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-zinc-600">{meta}</div>
                )}
                {description && <p className="mt-1 max-w-prose text-sm text-zinc-600">{description}</p>}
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
                <header className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 px-4 py-3">
                    <h2 className="text-base leading-tight font-semibold text-zinc-900">{title}</h2>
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
    sorted,
    className,
}: {
    children?: ReactNode;
    align?: 'left' | 'right';
    sorted?: 'ascending' | 'descending';
    className?: string;
}) {
    return (
        <th
            scope="col"
            aria-sort={sorted}
            className={cx(
                'border-b border-zinc-200 bg-zinc-50 px-4 py-2 text-xs font-medium tracking-wide whitespace-nowrap text-zinc-600 uppercase',
                align === 'right' && 'text-right',
                className,
            )}
        >
            {children}
            {sorted && (
                <span aria-hidden="true" className="ml-1 text-zinc-500">
                    {sorted === 'ascending' ? '↑' : '↓'}
                </span>
            )}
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

/** An empty table or list, kept inside its frame: what belongs here, why it's worth filling, and what to do. */
export function EmptyState({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
    return (
        <div className="flex flex-col items-center gap-2 px-4 py-12 text-center">
            <p className="text-base font-medium text-zinc-900">{title}</p>
            {children && <p className="max-w-prose text-sm text-zinc-600">{children}</p>}
            {action && <div className="mt-2 flex flex-wrap justify-center gap-2">{action}</div>}
        </div>
    );
}

export function EmptyRow({
    colSpan,
    title,
    children,
    action,
}: {
    colSpan: number;
    title: string;
    children?: ReactNode;
    action?: ReactNode;
}) {
    return (
        <tr>
            <td colSpan={colSpan}>
                <EmptyState title={title} action={action}>
                    {children}
                </EmptyState>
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
                'inline-flex items-center rounded px-2 py-1 text-xs leading-none font-medium whitespace-nowrap',
                tones[tone],
            )}
        >
            {children}
        </span>
    );
}

export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: ReactNode }) {
    return (
        <div className="rounded-lg border border-zinc-200 bg-white px-4 py-4">
            <dt className="text-sm text-zinc-600">{label}</dt>
            <dd className="mt-1 text-2xl leading-tight font-semibold tracking-tight tabular-nums">{value}</dd>
            {hint && <dd className="mt-1 text-xs text-zinc-600">{hint}</dd>}
        </div>
    );
}

export function DescriptionList({ items }: { items: [string, ReactNode][] }) {
    return (
        <dl className="grid grid-cols-1 gap-x-8 gap-y-4 px-4 py-4 text-sm sm:grid-cols-2">
            {items.map(([term, detail]) => (
                <div key={term}>
                    <dt className="text-zinc-600">{term}</dt>
                    <dd className="mt-1 text-zinc-900">{detail || '—'}</dd>
                </div>
            ))}
        </dl>
    );
}

export interface Tab {
    id: string;
    label: string;
    count?: number;
    content: ReactNode;
}

export function Tabs({ tabs }: { tabs: Tab[] }) {
    const [active, setActive] = useState(() => {
        const hash = typeof window === 'undefined' ? '' : window.location.hash.slice(1);
        return tabs.some((tab) => tab.id === hash) ? hash : tabs[0].id;
    });
    const baseId = useId();

    function select(id: string) {
        setActive(id);
        window.history.replaceState(window.history.state, '', `#${id}`);
    }

    function onKeyDown(event: KeyboardEvent, index: number) {
        const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;

        if (step === 0) {
            return;
        }

        event.preventDefault();
        const next = tabs[(index + step + tabs.length) % tabs.length];
        select(next.id);
        document.getElementById(`${baseId}-${next.id}-tab`)?.focus();
    }

    return (
        <div>
            <div role="tablist" className="mb-4 flex snap-x gap-1 overflow-x-auto border-b border-zinc-200">
                {tabs.map((tab, index) => {
                    const selected = tab.id === active;

                    return (
                        <button
                            key={tab.id}
                            id={`${baseId}-${tab.id}-tab`}
                            type="button"
                            role="tab"
                            aria-selected={selected}
                            aria-controls={`${baseId}-${tab.id}-panel`}
                            tabIndex={selected ? 0 : -1}
                            onClick={() => select(tab.id)}
                            onKeyDown={(event) => onKeyDown(event, index)}
                            className={cx(
                                '-mb-px min-h-11 shrink-0 snap-start border-b-2 px-3 text-sm sm:px-4 font-medium whitespace-nowrap transition-colors duration-150',
                                selected
                                    ? 'border-teal-700 text-teal-900'
                                    : 'border-transparent text-zinc-600 hover:text-zinc-900',
                            )}
                        >
                            {tab.label}
                            {tab.count !== undefined && (
                                <span className="ml-2 text-xs text-zinc-500 tabular-nums">{tab.count}</span>
                            )}
                        </button>
                    );
                })}
            </div>
            {tabs.map((tab) => (
                <div
                    key={tab.id}
                    id={`${baseId}-${tab.id}-panel`}
                    role="tabpanel"
                    aria-labelledby={`${baseId}-${tab.id}-tab`}
                    hidden={tab.id !== active}
                >
                    {tab.content}
                </div>
            ))}
        </div>
    );
}

const controlClass =
    'block min-h-9 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-500 focus:border-teal-600 focus:outline-none pointer-coarse:min-h-11 aria-invalid:border-red-600';

type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

function lowerFirst(label: string): string {
    return /^[A-Z]{2}/.test(label) ? label : label.charAt(0).toLowerCase() + label.slice(1);
}

/** The browser's constraint check, phrased as an instruction rather than a complaint. */
function describeInvalid(element: Control, label: string, requiredMessage?: string): string {
    const validity = element.validity;

    if (validity.valueMissing) {
        if (requiredMessage) {
            return requiredMessage;
        }

        return element instanceof HTMLSelectElement
            ? `Choose a ${lowerFirst(label)}.`
            : `Enter the ${lowerFirst(label)}.`;
    }

    if (validity.typeMismatch && element.type === 'email') {
        return 'Enter an email address like name@example.com.';
    }

    if (validity.badInput) {
        return 'Enter a number.';
    }

    if (element instanceof HTMLInputElement) {
        if (validity.rangeUnderflow) {
            return `Enter ${element.min} or more.`;
        }

        if (validity.rangeOverflow) {
            return `Enter ${element.max} or less.`;
        }

        if (validity.stepMismatch) {
            return element.step === '1' ? 'Enter a whole number.' : 'Use at most two decimal places.';
        }

        if (validity.tooLong) {
            return `Use ${element.maxLength} characters or fewer.`;
        }
    }

    return element.validationMessage;
}

/**
 * Blur-first validation: nothing is flagged while typing, the field is checked when it's left, and an error clears
 * as soon as the person starts correcting it. Server errors follow the same clear-on-edit rule.
 */
function useFieldValidation(label: string, serverError: string | undefined, requiredMessage: string | undefined) {
    const [localError, setLocalError] = useState<string>();
    const [serverHidden, setServerHidden] = useState(false);

    useEffect(() => router.on('finish', () => setServerHidden(false)), []);

    return {
        error: localError ?? (serverHidden ? undefined : serverError),
        onBlur: (event: FocusEvent<Control>) => {
            const element = event.currentTarget;
            setLocalError(element.checkValidity() ? undefined : describeInvalid(element, label, requiredMessage));
        },
        onEdit: () => {
            setLocalError(undefined);
            setServerHidden(true);
        },
    };
}

interface FieldProps {
    label: string;
    error?: string;
    hint?: ReactNode;
    className?: string;
    optional?: boolean;
    requiredMessage?: string;
    hideLabel?: boolean;
}

function Field({
    label,
    error,
    hint,
    className,
    id,
    required,
    optional,
    hideLabel,
    children,
}: Omit<FieldProps, 'requiredMessage'> & { id: string; required?: boolean; children: ReactNode }) {
    return (
        <div className={className}>
            <label htmlFor={id} className={cx('mb-1 block text-sm font-medium text-zinc-800', hideLabel && 'sr-only')}>
                {label}
                {required && (
                    <span aria-hidden="true" className="ml-1 text-zinc-500">
                        *
                    </span>
                )}
                {optional && <span className="ml-1 font-normal text-zinc-500">(optional)</span>}
            </label>
            {children}
            {hint && !error && (
                <p id={`${id}-hint`} className="mt-1 text-xs text-zinc-600">
                    {hint}
                </p>
            )}
            {error && (
                <p id={`${id}-error`} className="mt-1 text-sm text-red-700">
                    {error}
                </p>
            )}
        </div>
    );
}

function describedBy(id: string, error?: string, hint?: ReactNode): string | undefined {
    if (error) {
        return `${id}-error`;
    }

    return hint ? `${id}-hint` : undefined;
}

export function TextField({
    label,
    error: serverError,
    hint,
    className,
    optional,
    requiredMessage,
    hideLabel,
    onChange,
    onBlur,
    ...props
}: FieldProps & ComponentProps<'input'>) {
    const id = useId();
    const { error, onBlur: validate, onEdit } = useFieldValidation(label, serverError, requiredMessage);

    return (
        <Field
            id={id}
            label={label}
            error={error}
            hint={hint}
            className={className}
            required={props.required}
            optional={optional}
            hideLabel={hideLabel}
        >
            <input
                id={id}
                className={controlClass}
                aria-invalid={error ? true : undefined}
                aria-describedby={describedBy(id, error, hint)}
                onBlur={(event) => {
                    validate(event);
                    onBlur?.(event);
                }}
                onChange={(event) => {
                    onEdit();
                    onChange?.(event);
                }}
                {...props}
            />
        </Field>
    );
}

export function TextAreaField({
    label,
    error: serverError,
    hint,
    className,
    optional,
    requiredMessage,
    hideLabel,
    onChange,
    onBlur,
    ...props
}: FieldProps & ComponentProps<'textarea'>) {
    const id = useId();
    const { error, onBlur: validate, onEdit } = useFieldValidation(label, serverError, requiredMessage);

    return (
        <Field
            id={id}
            label={label}
            error={error}
            hint={hint}
            className={className}
            required={props.required}
            optional={optional}
            hideLabel={hideLabel}
        >
            <textarea
                id={id}
                rows={3}
                className={controlClass}
                aria-invalid={error ? true : undefined}
                aria-describedby={describedBy(id, error, hint)}
                onBlur={(event) => {
                    validate(event);
                    onBlur?.(event);
                }}
                onChange={(event) => {
                    onEdit();
                    onChange?.(event);
                }}
                {...props}
            />
        </Field>
    );
}

export function SelectField({
    label,
    error: serverError,
    hint,
    className,
    optional,
    requiredMessage,
    hideLabel,
    children,
    onChange,
    onBlur,
    ...props
}: FieldProps & ComponentProps<'select'>) {
    const id = useId();
    const { error, onBlur: validate, onEdit } = useFieldValidation(label, serverError, requiredMessage);

    return (
        <Field
            id={id}
            label={label}
            error={error}
            hint={hint}
            className={className}
            required={props.required}
            optional={optional}
            hideLabel={hideLabel}
        >
            <select
                id={id}
                className={controlClass}
                aria-invalid={error ? true : undefined}
                aria-describedby={describedBy(id, error, hint)}
                onBlur={(event) => {
                    validate(event);
                    onBlur?.(event);
                }}
                onChange={(event) => {
                    onEdit();
                    onChange?.(event);
                }}
                {...props}
            >
                {children}
            </select>
        </Field>
    );
}

export function Checkbox({ label, hint, ...props }: { label: string; hint?: string } & ComponentProps<'input'>) {
    return (
        <label className="inline-flex min-h-9 items-start gap-3 text-sm text-zinc-800 pointer-coarse:min-h-11">
            <input type="checkbox" className="mt-1 size-4 rounded border-zinc-300 accent-teal-700" {...props} />
            <span>
                {label}
                {hint && <span className="block text-xs text-zinc-600">{hint}</span>}
            </span>
        </label>
    );
}

/** Save and Cancel stay on screen while a long form scrolls. */
export function FormActions({ children }: { children: ReactNode }) {
    return (
        <div className="sticky bottom-0 flex flex-wrap items-center gap-2 rounded-b-lg border-t border-zinc-200 bg-white px-4 py-3">
            {children}
        </div>
    );
}

export function FormBody({ children }: { children: ReactNode }) {
    return <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2">{children}</div>;
}

/** The width a single-column form reads best at. */
export const formWidth = 'max-w-[40rem]';
