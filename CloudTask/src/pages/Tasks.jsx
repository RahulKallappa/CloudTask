import { useCallback, useEffect, useState } from 'react';
import { LayoutGrid, Plus, Search, Table } from 'lucide-react';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import TaskTable from '../components/TaskTable';
import { useAuth } from '../context/AuthContext';
import {
  createTask,
  deleteTask,
  fetchTasks,
  toggleTaskStatus,
  updateTask,
} from '../lib/taskService';
import { filterAndSortTasks } from '../lib/taskUtils';

export default function Tasks() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortBy, setSortBy] = useState('deadline_asc');
  const [viewMode, setViewMode] = useState('table');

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
      setError(err?.message || 'Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const filteredTasks = filterAndSortTasks(tasks, {
    search,
    status: statusFilter,
    priority: priorityFilter,
    sortBy,
  });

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
      setError(err?.message || 'Failed to update task status.');
    }
  }

  async function handleDeleteTask(task) {
    if (!user?.id) return;
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    try {
      await deleteTask(task.id, user.id);
      setTasks((prev) => prev.filter((item) => item.id !== task.id));
    } catch (err) {
      setError(err?.message || 'Failed to delete task.');
    }
  }

  function resetFilters() {
    setSearch('');
    setStatusFilter('all');
    setPriorityFilter('all');
    setSortBy('deadline_asc');
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-navy-900">
            My Tasks
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Create, search, filter, and track all your assignments.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingTask(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-1.5 rounded-md bg-teal-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-teal-700"
        >
          <Plus className="h-4 w-4" />
          <span>Add Task</span>
        </button>
      </div>

      {error && (
        <div className="rounded-md border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="search"
              aria-label="Search tasks"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, course, or notes..."
              className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
              <option value="overdue">Overdue</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Filter by priority"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            >
              <option value="all">All Priorities</option>
              <option value="high">High Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="low">Low Priority</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Sort tasks"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            >
              <option value="deadline_asc">Deadline (Soonest)</option>
              <option value="deadline_desc">Deadline (Latest)</option>
              <option value="priority_desc">Priority (Highest)</option>
              <option value="created_desc">Recently Added</option>
            </select>
          </div>

          <div className="hidden items-center justify-end gap-1 md:col-span-2 md:flex">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              aria-label="Table view"
              className={`rounded-md p-2 ${
                viewMode === 'table'
                  ? 'bg-navy-900 text-white'
                  : 'border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Table className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              aria-label="Card view"
              className={`rounded-md p-2 ${
                viewMode === 'cards'
                  ? 'bg-navy-900 text-white'
                  : 'border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="rounded-lg border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Loading tasks from Supabase...
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-sm font-medium text-navy-900">
            No matching tasks found
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {tasks.length === 0
              ? 'Add your first assignment or lab task to get started.'
              : 'Try adjusting your search or filter criteria.'}
          </p>
          {tasks.length > 0 && (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-3 rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Reset filters
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>
              Showing <strong className="text-navy-900">{filteredTasks.length}</strong>{' '}
              of {tasks.length} tasks
            </span>
          </div>

          {viewMode === 'table' ? (
            <>
              <div className="hidden md:block">
                <TaskTable
                  tasks={filteredTasks}
                  onToggleStatus={handleToggleStatus}
                  onEdit={(task) => {
                    setEditingTask(task);
                    setModalOpen(true);
                  }}
                  onDelete={handleDeleteTask}
                />
              </div>
              <div className="grid grid-cols-1 gap-3 md:hidden">
                {filteredTasks.map((task) => (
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
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filteredTasks.map((task) => (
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
          )}
        </>
      )}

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
