import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';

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
    filters: { status?: string };
};

export default function AdminTasks({ tasks, filters }: Props) {
    function filterByStatus(status: string) {
        router.get('/admin', status ? { status } : {}, { preserveState: true, replace: true });
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="All tasks" />
            <div className="flex flex-col gap-4 p-4">
                <div className="flex items-center justify-between gap-4">
                    <p className="text-muted-foreground text-sm">
                        Showing {tasks.from ?? 0}–{tasks.to ?? 0} of {tasks.total} tasks
                    </p>
                    <select
                        value={filters.status ?? ''}
                        onChange={(e) => filterByStatus(e.target.value)}
                        className="rounded-md border px-3 py-2 text-sm"
                    >
                        <option value="">All statuses</option>
                        <option value="todo">To do</option>
                        <option value="progress">In progress</option>
                        <option value="done">Completed</option>
                    </select>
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