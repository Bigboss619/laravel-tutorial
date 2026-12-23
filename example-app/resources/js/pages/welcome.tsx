import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { type SharedData } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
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
import { FormEvent, useMemo, useState } from 'react';

type Status = 'todo' | 'progress' | 'done';

type Task = {
    id: number;
    title: string;
    description: string;
    status: Status;
    priority: 'Low' | 'Medium' | 'High';
    due: string;
    assignee: string;
};

const initialTasks: Task[] = [
    {
        id: 1,
        title: 'Design project homepage',
        description: 'Prepare the layout and review the first visual direction.',
        status: 'todo',
        priority: 'High',
        due: 'Dec 26',
        assignee: 'AM',
    },
    {
        id: 2,
        title: 'Write API documentation',
        description: 'Document the routes and expected request payloads.',
        status: 'todo',
        priority: 'Medium',
        due: 'Dec 28',
        assignee: 'JK',
    },
    {
        id: 3,
        title: 'Build authentication flow',
        description: 'Complete login, registration, and password reset screens.',
        status: 'progress',
        priority: 'High',
        due: 'Dec 24',
        assignee: 'NR',
    },
    {
        id: 4,
        title: 'Create database models',
        description: 'Define relationships for users, projects, and tasks.',
        status: 'progress',
        priority: 'Medium',
        due: 'Dec 27',
        assignee: 'AM',
    },
    {
        id: 5,
        title: 'Set up project repository',
        description: 'Initialize Git, add branches, and configure the README.',
        status: 'done',
        priority: 'Low',
        due: 'Dec 20',
        assignee: 'JK',
    },
];

const columns: { id: Status; title: string; color: string }[] = [
    { id: 'todo', title: 'To do', color: 'bg-slate-400' },
    { id: 'progress', title: 'In progress', color: 'bg-amber-400' },
    { id: 'done', title: 'Completed', color: 'bg-emerald-500' },
];

export default function Welcome() {
    const { auth } = usePage<SharedData>().props;
    const [tasks, setTasks] = useState(initialTasks);
    const [search, setSearch] = useState('');
    const [dialogOpen, setDialogOpen] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [form, setForm] = useState({
        title: '',
        description: '',
        status: 'todo' as Status,
        priority: 'Medium' as Task['priority'],
        due: '',
    });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [notice, setNotice] = useState('');

    const visibleTasks = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return tasks;
        return tasks.filter((task) =>
            `${task.title} ${task.description} ${task.assignee}`.toLowerCase().includes(term),
        );
    }, [search, tasks]);

    function openTaskDialog() {
        setForm({ title: '', description: '', status: 'todo', priority: 'Medium', due: '' });
        setErrors({});
        setDialogOpen(true);
    }

    function addTask(event: FormEvent) {
        event.preventDefault();
        const nextErrors: Record<string, string> = {};

        if (form.title.trim().length < 3) {
            nextErrors.title = 'The task title must contain at least 3 characters.';
        }
        if (!form.description.trim()) {
            nextErrors.description = 'Please add a short task description.';
        }
        if (!form.due) {
            nextErrors.due = 'Choose a due date.';
        }

        if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors);
            return;
        }

    //     setTasks((current) => [
    //         ...current,
    //         {
    //             id: Date.now(),
    //             title: form.title.trim(),
    //             description: form.description.trim(),
    //             status: form.status,
    //             priority: form.priority,
    //             due: new Date(`${form.due}T12:00:00`).toLocaleDateString('en-US', {
    //                 month: 'short',
    //                 day: 'numeric',
    //             }),
    //             assignee: 'YOU',
    //         },
    //     ]);
    //     setErrors({});
    //     setDialogOpen(false);
    //     setNotice('Task added successfully.');
    //     window.setTimeout(() => setNotice(''), 3000);
    // }

    // Form Validation and Submission using Inertia.js
    
    router.post('/tasks', form, {
        onSuccess: () => {
            setErrors({});
            setDialogOpen(false);
            setNotice('Task added successfully.');
            window.setTimeout(() => setNotice(''), 3000);
        },
    });

    function moveTask(taskId: number) {
        setTasks((current) =>
            current.map((task) => {
                if (task.id !== taskId) return task;
                const nextStatus: Status =
                    task.status === 'todo' ? 'progress' : task.status === 'progress' ? 'done' : 'todo';
                return { ...task, status: nextStatus };
            }),
        );
    }

    return (
        <>
            <Head title="Task Board">
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link
                    href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600,700"
                    rel="stylesheet"
                />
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

                    <nav className="hidden items-center gap-1 ml-10 lg:flex">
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
                            <span className="absolute right-1.5 top-1.5 size-2 rounded-full border-2 border-white bg-rose-500" />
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
                            <Link href={route('login')} className="rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-semibold hover:bg-slate-50">
                                Sign in
                            </Link>
                        )}
                    </div>
                </header>

                {mobileMenuOpen && (
                    <nav className="border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
                        <div className="flex flex-col gap-1">
                            <Link href="/" className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-semibold">My tasks</Link>
                            <Link href="/projects" className="rounded-lg px-3 py-2 text-sm text-slate-600">Projects</Link>
                            <Link href="/team" className="rounded-lg px-3 py-2 text-sm text-slate-600">Team</Link>
                        </div>
                    </nav>
                )}

                <div className="flex">
                    <aside className="hidden min-h-[calc(100vh-64px)] w-60 shrink-0 border-r border-slate-200 bg-white px-4 py-6 lg:block">
                        <div className="space-y-1">
                            <a href="#" className="flex items-center gap-3 rounded-lg bg-emerald-50 px-3 py-2.5 text-sm font-semibold text-emerald-700">
                                <LayoutDashboard className="size-4" />
                                Overview
                            </a>
                            <a href="#" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50">
                                <ListTodo className="size-4" />
                                All tasks
                            </a>
                            <a href="#" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50">
                                <CalendarDays className="size-4" />
                                Calendar
                            </a>
                            <a href="#" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50">
                                <Archive className="size-4" />
                                Archive
                            </a>
                        </div>

                        <div className="mt-8">
                            <p className="px-3 text-xs font-bold uppercase tracking-[0.16em] text-slate-400">Learning map</p>
                            <div className="mt-3 space-y-2 px-3">
                                {[
                                    'Routing',
                                    'CSRF Protection',
                                    'Controllers',
                                    'Request & Response',
                                    'Error Handling',
                                ].map((item, index) => (
                                    <div key={item} className="flex items-center gap-2 text-xs text-slate-500">
                                        <span className={`flex size-5 items-center justify-center rounded-full ${index === 0 ? 'bg-emerald-500 text-white' : 'border border-slate-200 text-slate-400'}`}>
                                            {index === 0 ? <Check className="size-3" /> : index + 1}
                                        </span>
                                        {item}
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="mt-8 space-y-1">
                            <a href="#" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50">
                                <Users className="size-4" />
                                Team
                            </a>
                            <a href="#" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50">
                                <Settings className="size-4" />
                                Settings
                            </a>
                            <a href="#" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50">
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
                            <Button onClick={openTaskDialog} className="h-11 rounded-lg bg-emerald-500 px-4 text-white shadow-sm hover:bg-emerald-600">
                                <Plus className="size-4" />
                                New task
                            </Button>
                        </div>

                        <div className="mb-6 flex flex-col gap-3 sm:flex-row">
                            <div className="relative max-w-md flex-1">
                                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                                <Input
                                    value={search}
                                    onChange={(event) => setSearch(event.target.value)}
                                    placeholder="Search tasks..."
                                    className="h-10 rounded-lg border-slate-200 bg-white pl-9"
                                />
                            </div>
                            <button type="button" className="flex h-10 items-center justify-between gap-6 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-600">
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
                                                        <button
                                                            type="button"
                                                            onClick={() => moveTask(task.id)}
                                                            className="rounded-md px-2 py-1 text-xs font-semibold text-slate-400 opacity-100 hover:bg-slate-100 hover:text-slate-700 sm:opacity-0 sm:group-hover:opacity-100"
                                                        >
                                                            Move
                                                        </button>
                                                    </div>
                                                    <h3 className="font-bold leading-snug">{task.title}</h3>
                                                    <p className="mt-1.5 min-h-10 text-sm leading-5 text-slate-500">
                                                        {task.description}
                                                    </p>
                                                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                                                        <span className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                                                            <CalendarDays className="size-3.5" />
                                                            {task.due}
                                                        </span>
                                                        <span className="flex size-7 items-center justify-center rounded-full bg-slate-900 text-[9px] font-bold text-white">
                                                            {task.assignee}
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
                                <DialogDescription>
                                    This demo form is running in the browser. Laravel validation will replace this later.
                                </DialogDescription>
                            </DialogHeader>

                            <div className="mt-5 space-y-4">
                                <div>
                                    <label htmlFor="title" className="mb-1.5 block text-sm font-semibold">
                                        Title
                                    </label>
                                    <Input
                                        id="title"
                                        value={form.title}
                                        onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
                                        placeholder="e.g. Create lesson notes"
                                        aria-invalid={Boolean(errors.title)}
                                    />
                                    {errors.title && <p className="mt-1 text-xs font-medium text-rose-600">{errors.title}</p>}
                                </div>

                                <div>
                                    <label htmlFor="description" className="mb-1.5 block text-sm font-semibold">
                                        Description
                                    </label>
                                    <textarea
                                        id="description"
                                        value={form.description}
                                        onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
                                        placeholder="What needs to be done?"
                                        className="min-h-24 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
                                        aria-invalid={Boolean(errors.description)}
                                    />
                                    {errors.description && <p className="mt-1 text-xs font-medium text-rose-600">{errors.description}</p>}
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label htmlFor="status" className="mb-1.5 block text-sm font-semibold">Status</label>
                                        <select
                                            id="status"
                                            value={form.status}
                                            onChange={(event) => setForm((current) => ({ ...current, status: event.target.value as Status }))}
                                            className="h-10 w-full rounded-md border border-input bg-white px-3 text-sm"
                                        >
                                            <option value="todo">To do</option>
                                            <option value="progress">In progress</option>
                                            <option value="done">Completed</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label htmlFor="priority" className="mb-1.5 block text-sm font-semibold">Priority</label>
                                        <select
                                            id="priority"
                                            value={form.priority}
                                            onChange={(event) => setForm((current) => ({ ...current, priority: event.target.value as Task['priority'] }))}
                                            className="h-10 w-full rounded-md border border-input bg-white px-3 text-sm"
                                        >
                                            <option value="Low">Low</option>
                                            <option value="Medium">Medium</option>
                                            <option value="High">High</option>
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label htmlFor="due" className="mb-1.5 block text-sm font-semibold">Due date</label>
                                    <Input
                                        id="due"
                                        type="date"
                                        value={form.due}
                                        onChange={(event) => setForm((current) => ({ ...current, due: event.target.value }))}
                                        aria-invalid={Boolean(errors.due)}
                                    />
                                    {errors.due && <p className="mt-1 text-xs font-medium text-rose-600">{errors.due}</p>}
                                </div>
                            </div>

                            <DialogFooter className="mt-6">
                                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                                    Cancel
                                </Button>
                                <Button type="submit" className="bg-emerald-500 text-white hover:bg-emerald-600">
                                    Add task
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
        </>
    );
}
