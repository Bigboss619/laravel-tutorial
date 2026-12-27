import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Feed', href: '/feed' }];

type Task = {
    id: number;
    title: string;
    description: string;
    status: string;
    due: string;
    created_at: string;
    user?: { id: number; name: string };
};

type CursorPaginated<T> = {
    data: T[];
    next_page_url: string | null;
};

type Props = { tasks: CursorPaginated<Task> };

export default function Feed({ tasks }: Props) {
    // Our OWN growing list: page 1, then page 1 + 2, then 1 + 2 + 3...
    const [items, setItems] = useState<Task[]>(tasks.data);
    const [nextUrl, setNextUrl] = useState(tasks.next_page_url);
    const [loading, setLoading] = useState(false);

    function loadMore() {
        if (!nextUrl) return;
        setLoading(true);

        router.get(
            nextUrl,
            {},
            {
                only: ['tasks'], // only reload the "tasks" prop, not auth, flash...
                preserveState: true, // keep our items list
                preserveScroll: true,
                preserveUrl: true, // don't jump to the top
                replace: true, // don't add each "load more" to browser history
                onSuccess: (page) => {
                    const next = (page.props as unknown as Props).tasks;
                    setItems((current) => [...current, ...next.data]); // APPEND the new ones
                    setNextUrl(next.next_page_url);
                },
                onFinish: () => setLoading(false),
            },
        );
    }

    // A reference to the invisible div at the bottom of the list
    const sentinelRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        // Nothing more to load, or already loading? Don't watch.
        if (!nextUrl || loading) return;

        const sentinel = sentinelRef.current;
        if (!sentinel) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    loadMore();
                }
            },
            { rootMargin: '200px' }, // start loading 200px BEFORE the bottom is reached
        );

        observer.observe(sentinel);

        return () => observer.disconnect(); // cleanup: stop watching the old version
    }, [nextUrl, loading]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Feed" />
            <div className="mx-auto flex w-full max-w-2xl flex-col gap-3 p-4">
                {items.map((task) => (
                    <article key={task.id} className="rounded-xl border p-4">
                        <div className="text-muted-foreground mb-1 flex justify-between text-xs">
                            <span>
                                #{task.id} {task.user && `· ${task.user.name}`}
                            </span>
                            <span>
                                {task.status} · due {task.due}
                            </span>
                        </div>
                        <h3 className="font-semibold">{task.title}</h3>
                        <p className="text-muted-foreground mt-1 line-clamp-2 text-sm">{task.description}</p>
                    </article>
                ))}

                {nextUrl ? (
                    <div ref={sentinelRef} className="flex justify-center py-6">
                        {loading ? (
                            <span className="text-muted-foreground text-sm">Loading more tasks…</span>
                        ) : (
                            <button type="button" onClick={loadMore} className="text-muted-foreground text-sm underline">
                                Load more
                            </button>
                        )}
                    </div>
                ) : (
                    <p className="text-muted-foreground py-4 text-center text-sm">You've reached the end 🎉</p>
                )}
            </div>
        </AppLayout>
    );
}
