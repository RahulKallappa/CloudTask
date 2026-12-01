import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock,
  Plus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  createTask,
  deleteTask,
  fetchTasks,
  toggleTaskStatus,
  updateTask,
} from '../lib/taskService';
import {
  computeTaskStats,
  filterAndSortTasks,
  formatDeadline,
} from '../lib/taskUtils';
import TaskCard from './TaskCard';
import TaskModal from './TaskModal';
import TaskTable from './TaskTable';

export default function Dashboard() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadTasks = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    setError('');
    try {
      const data = await fetchTasks(user.id);
      setTasks(data);
    } catch (err) {
      setError(err?.message || 'Failed to load dashboard tasks.');
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const stats = computeTaskStats(tasks);
  const upcomingTasks = filterAndSortTasks(tasks, {
    status: 'pending',
    sortBy: 'deadline_asc',
  }).slice(0, 4);

  const recentTasks = filterAndSortTasks(tasks, {
    sortBy: 'deadline_asc',
  }).slice(0, 5);

  const displayName =
    user?.user_metadata?.full_name ||
    user?.email?.split('@')[0] ||
    'Student';

  async function handleSaveTask(formData) {
    if (!user?.id) return;
    setSaving(true);
    try {
      if (editingTask) {
        const updated = await updateTask(editingTask.id, user.id, formData);
        setTasks((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        );
      } else {
        const created = await createTask(user.id, formData);
        setTasks((prev) => [created, ...prev]);
      }
      setModalOpen(false);
      setEditingTask(null);
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleStatus(task) {
    if (!user?.id) return;
    try {
      const updated = await toggleTaskStatus(task, user.id);
      setTasks((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
    } catch (err) {
      setError(err?.message || 'Could not update task status.');
    }
  }

  async function handleDeleteTask(task) {
    if (!user?.id) return;
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    try {
      await deleteTask(task.id, user.id);
      setTasks((prev) => prev.filter((item) => item.id !== task.id));
    } catch (err) {
      setError(err?.message || 'Could not delete task.');
    }
  }

  const statCards = [
    {
      label: 'Total Tasks',
      value: stats.total,
      icon: ClipboardList,
      iconWrap: 'bg-navy-50 text-navy-800',
    },
    {
      label: 'Pending',
      value: stats.pending,
      icon: Clock,
      iconWrap: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Completed',
      value: stats.completed,
      icon: CheckCircle2,
      iconWrap: 'bg-teal-50 text-teal-700',
    },
    {
      label: 'Overdue',
      value: stats.overdue,
      icon: AlertCircle,
      iconWrap: 'bg-rose-50 text-rose-700',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-navy-900">
            Welcome back, {displayName}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Track your coursework, deadlines, and daily study tasks.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            to="/tasks"
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <span>All Tasks</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={() => {
              setEditingTask(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-md bg-teal-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm hover:bg-teal-700"
          >
            <Plus className="h-4 w-4" />
            <span>New Task</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-md border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Stat Cards */}
      <section aria-label="Task statistics">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map(({ label, value, icon: Icon, iconWrap }) => (
            <div
              key={label}
              className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  {label}
                </p>
                <p className="mt-1.5 text-2xl font-bold tabular-nums text-navy-900">
                  {loading ? '—' : value}
                </p>
              </div>
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-lg ${iconWrap}`}
              >
                <Icon className="h-5 w-5" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Progress & Upcoming Deadlines */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-navy-900">
            Completion Progress
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Overall ratio of completed coursework tasks
          </p>
          <div className="mt-5">
            <div className="flex items-baseline justify-between">
              <span className="text-3xl font-bold tabular-nums text-navy-900">
                {stats.completionRate}%
              </span>
              <span className="text-xs text-slate-500 tabular-nums">
                {stats.completed} of {stats.total} done
              </span>
            </div>
            <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-teal-600 transition-all duration-300"
                style={{ width: `${stats.completionRate}%` }}
              />
            </div>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-xs">
            <div>
              <span className="text-slate-500">Due in 3 days</span>
              <p className="mt-0.5 text-sm font-semibold tabular-nums text-navy-900">
                {stats.dueSoon}
              </p>
            </div>
            <div>
              <span className="text-slate-500">Needs attention</span>
              <p className="mt-0.5 text-sm font-semibold tabular-nums text-rose-600">
                {stats.overdue} overdue
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CalendarClock className="h-4 w-4 text-teal-600" />
              <h2 className="text-sm font-semibold text-navy-900">
                Upcoming Deadlines
              </h2>
            </div>
            <Link
              to="/tasks"
              className="text-xs font-medium text-teal-700 hover:underline"
            >
              Manage all
            </Link>
          </div>

          {loading ? (
            <p className="mt-4 text-sm text-slate-500">Loading tasks...</p>
          ) : upcomingTasks.length === 0 ? (
            <div className="mt-4 rounded-md border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
              No pending tasks right now. Click &ldquo;New Task&rdquo; to add
              your next assignment.
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {upcomingTasks.map((task) => (
                <li
                  key={task.id}
                  className="flex items-center justify-between gap-4 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-navy-900">
                      {task.title}
                    </p>
                    <p className="text-xs text-slate-500">
                      {task.course || 'General'}
                    </p>
                  </div>
                  <span className="shrink-0 rounded bg-slate-100 px-2.5 py-1 text-xs font-medium tabular-nums text-slate-700">
                    {formatDeadline(task.deadline)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Recent Tasks Table (Desktop) & Cards (Mobile) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-navy-900">
            Recent Tasks
          </h2>
          <Link
            to="/tasks"
            className="text-xs font-medium text-teal-700 hover:underline"
          >
            View full task board
          </Link>
        </div>

        {loading ? (
          <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Loading your tasks...
          </div>
        ) : recentTasks.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center">
            <p className="text-sm font-medium text-navy-900">
              Your workspace is empty
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Create your first student task to get started.
            </p>
          </div>
        ) : (
          <>
            <div className="hidden md:block">
              <TaskTable
                tasks={recentTasks}
                onToggleStatus={handleToggleStatus}
                onEdit={(task) => {
                  setEditingTask(task);
                  setModalOpen(true);
                }}
                onDelete={handleDeleteTask}
              />
            </div>
            <div className="grid grid-cols-1 gap-3 md:hidden">
              {recentTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onToggleStatus={handleToggleStatus}
                  onEdit={(item) => {
                    setEditingTask(item);
                    setModalOpen(true);
                  }}
                  onDelete={handleDeleteTask}
                />
              ))}
            </div>
          </>
        )}
      </section>

      <TaskModal
        isOpen={modalOpen}
        initialTask={editingTask}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleSaveTask}
        saving={saving}
      />
    </div>
  );
}
