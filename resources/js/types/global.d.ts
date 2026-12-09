import type { Abilities, User } from '@/types';

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        flashDataType: {
            toast?: string;
            error?: string;
        };
        sharedPageProps: {
            name: string;
            auth: { user: User | null; can: Abilities };
            status: string | null;
        };
    }
}
