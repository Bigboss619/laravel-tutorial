import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { type SharedData } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { echo, useConnectionStatus, useEcho } from '@laravel/echo-react';
import { useForm } from 'laravel-precognition-react-inertia';
import {
    Archive,
    Bell,
    CalendarDays,
    Check,
    ChevronDown,
    CircleHelp,
    LayoutDashboard,
    ListTodo,
    Menu,
    Plus,
    Search,
    Settings,
    Users,
} from 'lucide-react';
import { FormEvent, useEffect, useMemo, useState } from 'react';
type Status = 'todo' | 'progress' | 'done';

type Task = {
    id: number;
    title: string;
    description: string;
    status: Status;
    priority: 'Low' | 'Medium' | 'High';
    due: string;
    can: { update: boolean; delete: boolean };
    user?: { id: number; name: string }; //only included when admin is viewing all tasks
};

// For Broadcasting
type OnlineUser = {
    id: number;
    name: string;
    avatar: string | null;
};

const columns: { id: Status; title: string; color: string }[] = [
    { id: 'todo', title: 'To do', color: 'bg-slate-400' },
    { id: 'progress', title: 'In progress', color: 'bg-amber-400' },
    { id: 'done', title: 'Completed', color: 'bg-emerald-500' },
];

export default function Welcome() {
    const { auth, tasks: serverTasks } = usePage<SharedData & { tasks: Task[] }>().props;
    const [tasks, setTasks] = useState<Task[]>(serverTasks);
    useEffect(() => {
        setTasks(serverTasks);
    }, [serverTasks]);
    const [search, setSearch] = useState('');
    const [dialogOpen, setDialogOpen] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [online, setOnline] = useState<OnlineUser[]>([]);
    const status = useConnectionStatus();

    useEffect(() => {
        echo()
            .join('board')
            .here((users: OnlineUser[]) => setOnline(users))
            .joining((user: OnlineUser) => setOnline((current) => [...current.filter((u) => u.id !== user.id), user]))
            .leaving((user: OnlineUser) => setOnline((current) => current.filter((u) => u.id !== user.id)));

        return () => echo().leave('board');
    }, []);

    // Admins listen to every task; everyone else only to their own
    const channel = auth.can.admin ? 'admin.tasks' : `tasks.${auth.user.id}`;

    useEcho(channel, 'TaskChanged', () => {
        // Fetch only the "tasks" prop again; the server applies the policy and builds the "can" flags
        router.reload({ only: ['tasks'] });
    });

    const form = useForm('post', '/tasks', {
        title: '',
        description: '',
        status: 'todo' as Status,
        priority: 'Medium' as Task['priority'],
        due: '',
    });
    const [notice, setNotice] = useState('');

    const visibleTasks = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return tasks;
        return tasks.filter((task) => `${task.title} ${task.description} `.toLowerCase().includes(term));
    }, [search, tasks]);

    function openTaskDialog() {
        form.reset();
        form.clearErrors();
        setDialogOpen(true);
    }

    function addTask(event: FormEvent) {
        event.preventDefault();

        // No JavaScript rules any more: Laravel is the only source of truth
        form.submit({
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                setDialogOpen(false);
                setNotice('Task submitted successfully.');
                window.setTimeout(() => setNotice(''), 3000);
            },
        });
    }

    function moveTask(task: Task) {
        const nextStatus: Status = task.status === 'todo' ? 'progress' : task.status === 'progress' ? 'done' : 'todo';

        router.patch(`/tasks/${task.id}`, { status: nextStatus }, { preserveScroll: true });
    }

    return (
        <>
            <Head title="Task Board">
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600,700" rel="stylesheet" />
            </Head>

            <div className="min-h-screen bg-[#f7f8fa] text-slate-950">
                <header className="sticky top-0 z-40 flex h-16 items-center border-b border-slate-200 bg-white px-4 lg:px-6">
                    <button
                        type="button"
                        className="mr-3 rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
                        onClick={() => setMobileMenuOpen((open) => !open)}
                        aria-label="Toggle navigation"
                    >
                        <Menu className="size-5" />
                    </button>

                    <Link href="/" className="flex items-center gap-2.5">
                        <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-sm">
                            <Check className="size-5 stroke-[3]" />
                        </span>
                        <span className="text-lg font-bold tracking-tight">Taskly</span>
                    </Link>

                    <nav className="ml-10 hidden items-center gap-1 lg:flex">
                        <Link href="/" className="rounded-lg bg-slate-100 px-3.5 py-2 text-sm font-semibold">
                            My tasks
                        </Link>
                        <Link href="/projects" className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-500 hover:bg-slate-50">
                            Projects
                        </Link>
                        <Link href="/team" className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-500 hover:bg-slate-50">
                            Team
                        </Link>
                    </nav>

                    <div className="ml-auto flex items-center gap-2">
                        <button type="button" className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label="Notifications">
                            <Bell className="size-5" />
                            <span className="absolute top-1.5 right-1.5 size-2 rounded-full border-2 border-white bg-rose-500" />
                        </button>
                        {auth.user ? (
                            <Link
                                href={route('dashboard')}
                                className="flex size-9 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white"
                                title="Open dashboard"
                            >
                                {auth.user.name.slice(0, 2).toUpperCase()}
                            </Link>
                        ) : (
                            <Link
                                href={route('login')}
                                className="rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-semibold hover:bg-slate-50"
                            >
                                Sign in
                            </Link>
                        )}
                    </div>

                    <div className="mr-2 hidden items-center gap-3 sm:flex">
                        <span className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                            <span className={`size-2 rounded-full ${status === 'connected' ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                            {status === 'connected' ? 'Live' : 'Offline'}
                        </span>

                        <div className="flex -space-x-2">
                            {online.slice(0, 4).map((user) => (
                                <span
                                    key={user.id}
                                    title={user.name}
                                    className="flex size-8 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-slate-700 text-[10px] font-bold text-white"
                                >
                                    {user.avatar ? (
                                        <img src={user.avatar} alt={user.name} className="size-full object-cover" />
                                    ) : (
                                        user.name.slice(0, 2).toUpperCase()
                                    )}
                                </span>
                            ))}
                            {online.length > 4 && (
                                <span className="flex size-8 items-center justify-center rounded-full border-2 border-white bg-slate-200 text-[10px] font-bold text-slate-600">
                                    +{online.length - 4}
                                </span>
                            )}
                        </div>
                    </div>
                </header>

                {mobileMenuOpen && (
                    <nav className="border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
                        <div className="flex flex-col gap-1">
                            <Link href="/" className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-semibold">
                                My tasks
                            </Link>
                            <Link href="/projects" className="rounded-lg px-3 py-2 text-sm text-slate-600">
                                Projects
                            </Link>
                            <Link href="/team" className="rounded-lg px-3 py-2 text-sm text-slate-600">
                                Team
                            </Link>
                        </div>
                    </nav>
                )}

                <div className="flex">
                    <aside className="hidden min-h-[calc(100vh-64px)] w-60 shrink-0 border-r border-slate-200 bg-white px-4 py-6 lg:block">
                        <div className="space-y-1">
                            <a
                                href="#"
                                className="flex items-center gap-3 rounded-lg bg-emerald-50 px-3 py-2.5 text-sm font-semibold text-emerald-700"
                            >
                                <LayoutDashboard className="size-4" />
                                Overview
                            </a>
                            <a
                                href="#"
                                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                            >
                                <ListTodo className="size-4" />
                                All tasks
                            </a>
                            <a
                                href="#"
                                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                            >
                                <CalendarDays className="size-4" />
                                Calendar
                            </a>
                            <a
                                href="#"
                                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                            >
                                <Archive className="size-4" />
                                Archive
                            </a>
                        </div>

                        <div className="mt-8">
                            <p className="px-3 text-xs font-bold tracking-[0.16em] text-slate-400 uppercase">Learning map</p>
                            <div className="mt-3 space-y-2 px-3">
                                {['Routing', 'CSRF Protection', 'Controllers', 'Request & Response', 'Error Handling'].map((item, index) => (
                                    <div key={item} className="flex items-center gap-2 text-xs text-slate-500">
                                        <span
                                            className={`flex size-5 items-center justify-center rounded-full ${index === 0 ? 'bg-emerald-500 text-white' : 'border border-slate-200 text-slate-400'}`}
                                        >
                                            {index === 0 ? <Check className="size-3" /> : index + 1}
                                        </span>
                                        {item}
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="mt-8 space-y-1">
                            <a
                                href="#"
                                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                            >
                                <Users className="size-4" />
                                Team
                            </a>
                            <a
                                href="#"
                                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                            >
                                <Settings className="size-4" />
                                Settings
                            </a>
                            <a
                                href="#"
                                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                            >
                                <CircleHelp className="size-4" />
                                Help center
                            </a>
                        </div>
                    </aside>

                    <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
                        {notice && (
                            <div className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
                                <Check className="size-4" />
                                {notice}
                            </div>
                        )}

                        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                            <div>
                                <p className="mb-1 text-sm font-medium text-slate-400">Web Development</p>
                                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Project Tasks</h1>
                            </div>
                            <Button
                                onClick={openTaskDialog}
                                className="h-11 rounded-lg bg-emerald-500 px-4 text-white shadow-sm hover:bg-emerald-600"
                            >
                                <Plus className="size-4" />
                                New task
                            </Button>
                        </div>

                        <div className="mb-6 flex flex-col gap-3 sm:flex-row">
                            <div className="relative max-w-md flex-1">
                                <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
                                <Input
                                    value={search}
                                    onChange={(event) => setSearch(event.target.value)}
                                    placeholder="Search tasks..."
                                    className="h-10 rounded-lg border-slate-200 bg-white pl-9"
                                />
                            </div>
                            <button
                                type="button"
                                className="flex h-10 items-center justify-between gap-6 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-600"
                            >
                                This week
                                <ChevronDown className="size-4" />
                            </button>
                        </div>

                        <div className="grid gap-5 xl:grid-cols-3">
                            {columns.map((column) => {
                                const columnTasks = visibleTasks.filter((task) => task.status === column.id);
                                return (
                                    <section key={column.id} className="min-w-0">
                                        <div className="mb-3 flex items-center gap-2 px-1">
                                            <span className={`size-2.5 rounded-full ${column.color}`} />
                                            <h2 className="text-sm font-bold">{column.title}</h2>
                                            <span className="flex size-6 items-center justify-center rounded-full bg-slate-200 text-xs font-bold text-slate-500">
                                                {columnTasks.length}
                                            </span>
                                        </div>

                                        <div className="space-y-3">
                                            {columnTasks.map((task) => (
                                                <article
                                                    key={task.id}
                                                    className="group rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
                                                >
                                                    <div className="mb-3 flex items-start justify-between gap-3">
                                                        <span
                                                            className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                                                                task.priority === 'High'
                                                                    ? 'bg-rose-50 text-rose-600'
                                                                    : task.priority === 'Medium'
                                                                      ? 'bg-amber-50 text-amber-700'
                                                                      : 'bg-slate-100 text-slate-500'
                                                            }`}
                                                        >
                                                            {task.priority}
                                                        </span>
                                                        {task.can.update && (
                                                            <button
                                                                type="button"
                                                                onClick={() => moveTask(task)}
                                                                className="rounded-md px-2 py-1 text-xs font-semibold text-slate-400 opacity-100 hover:bg-slate-100 hover:text-slate-700 sm:opacity-0 sm:group-hover:opacity-100"
                                                            >
                                                                Move
                                                            </button>
                                                        )}
                                                        {task.can.delete && (
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    if (confirm('Delete this task?')) {
                                                                        router.delete(`/tasks/${task.id}`, { preserveScroll: true });
                                                                    }
                                                                }}
                                                                className="rounded-md px-2 py-1 text-xs font-semibold text-rose-400 hover:bg-rose-50 hover:text-rose-600"
                                                            >
                                                                Delete
                                                            </button>
                                                        )}{' '}
                                                    </div>
                                                    <h3 className="leading-snug font-bold">{task.title}</h3>
                                                    {task.user && <p className="mt-1.5 text-xs font-medium text-slate-400">by {task.user.name}</p>}
                                                    <p className="mt-1.5 min-h-10 text-sm leading-5 text-slate-500">{task.description}</p>
                                                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                                                        <span className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                                                            <CalendarDays className="size-3.5" />
                                                            {new Date(`${task.due}T12:00:00`).toLocaleDateString('en-US', {
                                                                month: 'short',
                                                                day: 'numeric',
                                                            })}
                                                        </span>
                                                        <span className="flex size-7 items-center justify-center rounded-full bg-slate-900 text-[9px] font-bold text-white">
                                                            T{task.id}
                                                        </span>
                                                    </div>
                                                </article>
                                            ))}

                                            {columnTasks.length === 0 && (
                                                <div className="rounded-xl border border-dashed border-slate-300 bg-white/50 px-4 py-8 text-center text-sm text-slate-400">
                                                    No matching tasks
                                                </div>
                                            )}
                                        </div>
                                    </section>
                                );
                            })}
                        </div>
                    </main>
                </div>

                <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                    <DialogContent className="bg-white">
                        <form onSubmit={addTask}>
                            <DialogHeader>
                                <DialogTitle>Create a new task</DialogTitle>
                                <DialogDescription>Fields are checked live by Laravel as you fill them in.</DialogDescription>
                            </DialogHeader>

                            <div className="mt-5 space-y-4">
                                <div>
                                    <label htmlFor="title" className="mb-1.5 block text-sm font-semibold">
                                        Title
                                    </label>
                                    <Input
                                        id="title"
                                        value={form.data.title}
                                        onChange={(event) => form.setData('title', event.target.value)}
                                        onBlur={() => form.validate('title')}
                                        placeholder="e.g. Create lesson notes"
                                        aria-invalid={form.invalid('title')}
                                    />
                                    {form.invalid('title') && <p className="mt-1 text-xs font-medium text-rose-600">{form.errors.title}</p>}
                                </div>

                                <div>
                                    <label htmlFor="description" className="mb-1.5 block text-sm font-semibold">
                                        Description
                                    </label>
                                    <textarea
                                        id="description"
                                        value={form.data.description}
                                        onChange={(event) => form.setData('description', event.target.value)}
                                        onBlur={() => form.validate('description')}
                                        placeholder="What needs to be done?"
                                        className="border-input focus:ring-ring min-h-24 w-full rounded-md border bg-transparent px-3 py-2 text-sm outline-none focus:ring-2"
                                        aria-invalid={form.invalid('description')}
                                    />
                                    {form.invalid('description') && (
                                        <p className="mt-1 text-xs font-medium text-rose-600">{form.errors.description}</p>
                                    )}
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label htmlFor="status" className="mb-1.5 block text-sm font-semibold">
                                            Status
                                        </label>
                                        <select
                                            id="status"
                                            value={form.data.status}
                                            onChange={(event) => form.setData('status', event.target.value as Status)}
                                            onBlur={() => form.validate('status')}
                                            className="border-input h-10 w-full rounded-md border bg-white px-3 text-sm"
                                        >
                                            <option value="todo">To do</option>
                                            <option value="progress">In progress</option>
                                            <option value="done">Completed</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label htmlFor="priority" className="mb-1.5 block text-sm font-semibold">
                                            Priority
                                        </label>
                                        <select
                                            id="priority"
                                            value={form.data.priority}
                                            onChange={(event) => form.setData('priority', event.target.value as Task['priority'])}
                                            onBlur={() => form.validate('priority')}
                                            className="border-input h-10 w-full rounded-md border bg-white px-3 text-sm"
                                        >
                                            <option value="Low">Low</option>
                                            <option value="Medium">Medium</option>
                                            <option value="High">High</option>
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label htmlFor="due" className="mb-1.5 block text-sm font-semibold">
                                        Due date
                                    </label>
                                    <Input
                                        id="due"
                                        type="date"
                                        value={form.data.due}
                                        onChange={(event) => form.setData('due', event.target.value)}
                                        onBlur={() => form.validate('due')}
                                        aria-invalid={form.invalid('due')}
                                    />
                                    {form.invalid('due') && <p className="mt-1 text-xs font-medium text-rose-600">{form.errors.due}</p>}
                                </div>
                            </div>

                            <DialogFooter className="mt-6">
                                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                                    Cancel
                                </Button>
                                <Button type="submit" disabled={form.processing} className="bg-emerald-500 text-white hover:bg-emerald-600">
                                    {form.processing ? 'Saving…' : 'Add task'}
                                </Button>
                                {form.validating && <p className="mt-3 text-xs text-slate-400">Checking…</p>}
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
        </>
    );
}
