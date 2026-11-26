import { usePage } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppLink, Container, ImportantBadge } from './primitives';

/** Satu pengumuman terpenting, tampil di bawah navbar Beranda. */
export function AnnouncementBar() {
    const { pengumuman } = usePage().props;
    const item = pengumuman.find((entry) => entry.important) ?? pengumuman[0];

    if (!item) {
        return null;
    }

    return (
        <div
            className={cn(
                'border-b',
                item.important
                    ? 'border-status-amber bg-status-amber-soft'
                    : 'border-stone bg-tint',
            )}
        >
            <Container className="flex min-h-12 flex-wrap items-center gap-x-4 gap-y-1 py-2.5">
                {item.important ? (
                    <ImportantBadge />
                ) : (
                    <span className="rounded-[4px] bg-navy px-2 py-1 text-[0.75rem] font-semibold text-white">
                        Pengumuman
                    </span>
                )}
                <p className="min-w-0 flex-1 basis-[calc(100%-6rem)] text-[0.9375rem] font-medium text-navy sm:basis-auto">
                    {item.title}
                    {item.isSample && (
                        <span className="mm-muted ml-2 text-[0.8125rem] font-normal text-ink-muted">
                            (Data Contoh)
                        </span>
                    )}
                </p>
                <AppLink
                    href="/informasi-desa?tab=pengumuman"
                    className="inline-flex min-h-10 items-center gap-1.5 text-[0.875rem] font-semibold text-navy underline decoration-[1.5px] underline-offset-4 hover:text-steel"
                >
                    Semua pengumuman
                    <ArrowRight className="size-4" aria-hidden="true" />
                </AppLink>
            </Container>
        </div>
    );
}
