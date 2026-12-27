import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'All tasks', href: '/admin' }];

type Task = {
    id: number;
    title: string;
    status: 'todo' | 'progress' | 'done';
    priority: string;
    due: string;
    user: { id: number; name: string };
};

type Paginated<T> = {
    data: T[];
    from: number | null;
    to: number | null;
    total: number;
    links: { url: string | null; label: string; active: boolean }[];
};

type Props = {
    tasks: Paginated<Task>;
    filters: { status?: string; search?: string };
};

export default function AdminTasks({ tasks, filters }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');

    // One function for ALL filters: keeps the current ones, changes only what you pass in
    function applyFilters(changes: { status?: string; search?: string }) {
        const next = { ...filters, ...changes };

        // Remove empty values, so the URL stays clean (no "?search=&status=")
        const query = Object.fromEntries(Object.entries(next).filter(([, value]) => value));

        router.get('/admin', query, { preserveState: true, replace: true, preserveScroll: true });
    }

    // Debounce: wait 300 ms after the user stops typing, then search
    useEffect(() => {
        if (search === (filters.search ?? '')) return; // nothing changed, so do nothing

        const timer = setTimeout(() => applyFilters({ search }), 300);
        return () => clearTimeout(timer); // typed again? cancel the old timer
    }, [search]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="All tasks" />
            <div className="flex flex-col gap-4 p-4">
                <div className="flex items-center justify-between gap-4">
                    <p className="text-muted-foreground text-sm">
                        Showing {tasks.from ?? 0}–{tasks.to ?? 0} of {tasks.total} tasks
                    </p>
                    <div className="flex gap-2">
                        <input
                            type="search"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search tasks..."
                            className="rounded-md border px-3 py-2 text-sm"
                        />
                        <select
                            value={filters.status ?? ''}
                            onChange={(e) => applyFilters({ status: e.target.value })}
                            className="rounded-md border px-3 py-2 text-sm"
                        ></select>
                    </div>

                    <option value="">All statuses</option>
                    <option value="todo">To do</option>
                    <option value="progress">In progress</option>
                    <option value="done">Completed</option>
                </div>

                <div className="overflow-x-auto rounded-xl border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left">
                            <tr>
                                <th className="px-4 py-3">Title</th>
                                <th className="px-4 py-3">Owner</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3">Priority</th>
                                <th className="px-4 py-3">Due</th>
                            </tr>
                        </thead>
                        <tbody>
                            {tasks.data.map((task) => (
                                <tr key={task.id} className="border-t">
                                    <td className="px-4 py-3">{task.title}</td>
                                    <td className="px-4 py-3">{task.user.name}</td>
                                    <td className="px-4 py-3">{task.status}</td>
                                    <td className="px-4 py-3">{task.priority}</td>
                                    <td className="px-4 py-3">{task.due}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {tasks.data.length === 0 && <p className="text-muted-foreground p-6 text-center text-sm">No tasks match your filter</p>}
                </div>

                <nav className="flex flex-wrap gap-1">
                    {tasks.links.map((link, i) =>
                        link.url ? (
                            <Link
                                key={i}
                                href={link.url}
                                preserveScroll
                                className={`rounded-md border px-3 py-1.5 text-sm ${link.active ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'}`}
                            >
                                {link.label.replace('&laquo;', '«').replace('&raquo;', '»')}
                            </Link>
                        ) : (
                            <span key={i} className="text-muted-foreground rounded-md border px-3 py-1.5 text-sm opacity-50">
                                {link.label.replace('&laquo;', '«').replace('&raquo;', '»')}
                            </span>
                        ),
                    )}
                </nav>
            </div>
        </AppLayout>
    );
}
