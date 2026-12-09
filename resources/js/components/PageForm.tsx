import { Form } from '@inertiajs/react';
import type { ReactNode } from 'react';

import { DraftNotice, LeaveGuard, useFormDraft } from '@/components/overlays';
import { Button, ButtonLink, Card, cx, FormActions, formWidth } from '@/components/ui';

type Errors = Record<string, string | undefined>;

interface Props {
    action: string;
    method: 'post' | 'put';
    submitLabel: string;
    cancelHref: string;
    /** Keeps unsaved input in this browser under this key until the form is saved. Leave out for forms with secrets. */
    draftKey?: string;
    resetOnSuccess?: string[];
    children: (errors: Errors) => ReactNode;
}

/** The Form pattern: one narrow column, sticky actions, a guard against leaving with unsaved changes. */
export default function PageForm({
    action,
    method,
    submitLabel,
    cancelHref,
    draftKey,
    resetOnSuccess,
    children,
}: Props) {
    const draft = useFormDraft(draftKey ?? '');
    const drafting = Boolean(draftKey);

    return (
        <Card className={cx(formWidth)}>
            <Form
                action={action}
                method={method}
                noValidate
                resetOnSuccess={resetOnSuccess}
                onSuccess={() => drafting && draft.clear()}
            >
                {({ errors, processing, isDirty }) => (
                    <div ref={drafting ? draft.ref : undefined}>
                        <LeaveGuard dirty={(isDirty || (drafting && draft.restoredAt !== null)) && !processing} />
                        {drafting && <DraftNotice savedAt={draft.restoredAt} onDiscard={draft.discard} />}
                        {children(errors)}
                        <FormActions>
                            <Button type="submit" disabled={processing} aria-busy={processing}>
                                {processing ? 'Saving…' : submitLabel}
                            </Button>
                            <ButtonLink href={cancelHref} variant="ghost">
                                Cancel
                            </ButtonLink>
                        </FormActions>
                    </div>
                )}
            </Form>
        </Card>
    );
}
