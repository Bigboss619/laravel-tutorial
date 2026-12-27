import FlashMessage from '@/components/flash-message';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Dashboard', href: '/dashboard' }];

type Props = {
    stats: { todo: number; progress: number; done: number; overdue: number };
    overdueList: { id: number; title: string; due: string; owner: string }[];
    topUsers: { name: string; total: number }[];
};

export default function Dashboard({ stats, overdueList, topUsers }: Props) {
    const cards = [
        { label: 'To do', value: stats.todo, color: 'text-slate-600' },
        { label: 'In progress', value: stats.progress, color: 'text-amber-600' },
        { label: 'Completed', value: stats.done, color: 'text-emerald-600' },
        { label: 'Overdue', value: stats.overdue, color: 'text-rose-600' },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <FlashMessage />

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {cards.map((card) => (
                        <div key={card.label} className="rounded-xl border p-5">
                            <p className="text-muted-foreground text-sm">{card.label}</p>
                            <p className={`mt-1 text-3xl font-bold ${card.color}`}>{card.value}</p>
                        </div>
                    ))}
                </div>

                <div className="grid gap-4 lg:grid-cols-2">
                    <div className="rounded-xl border p-5">
                        <h2 className="mb-3 font-semibold">Most overdue</h2>
                        {overdueList.length === 0 && <p className="text-muted-foreground text-sm">Nothing overdue 🎉</p>}
                        <ul className="space-y-2">
                            {overdueList.map((task) => (
                                <li key={task.id} className="flex justify-between gap-4 text-sm">
                                    <span className="truncate">{task.title}</span>
                                    <span className="text-muted-foreground shrink-0">
                                        {task.owner} · {task.due}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {topUsers.length > 0 && (
                        <div className="rounded-xl border p-5">
                            <h2 className="mb-3 font-semibold">Busiest users</h2>
                            <ul className="space-y-2">
                                {topUsers.map((u) => (
                                    <li key={u.name} className="flex justify-between text-sm">
                                        <span>{u.name}</span>
                                        <span className="font-semibold">{u.total} tasks</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
