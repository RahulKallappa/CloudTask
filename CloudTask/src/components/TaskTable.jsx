import { Check, Pencil, Trash2 } from 'lucide-react';
import {
  PRIORITY_META,
  STATUS_META,
  formatDeadline,
  getEffectiveStatus,
} from '../lib/taskUtils';

export default function TaskTable({ tasks, onToggleStatus, onEdit, onDelete }) {
  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th scope="col" className="w-10 px-4 py-3">
                <span className="sr-only">Done</span>
              </th>
              <th scope="col" className="px-4 py-3">
                Task
              </th>
              <th scope="col" className="px-4 py-3">
                Course
              </th>
              <th scope="col" className="px-4 py-3">
                Deadline
              </th>
              <th scope="col" className="px-4 py-3">
                Priority
              </th>
              <th scope="col" className="px-4 py-3">
                Status
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {tasks.map((task) => {
              const effectiveStatus = getEffectiveStatus(task);
              const statusMeta = STATUS_META[effectiveStatus];
              const priorityMeta =
                PRIORITY_META[task.priority] || PRIORITY_META.medium;
              const isCompleted = task.status === 'completed';

              return (
                <tr
                  key={task.id}
                  className="transition-colors hover:bg-slate-50/70"
                >
                  <td className="px-4 py-3.5 align-top">
                    <button
                      type="button"
                      onClick={() => onToggleStatus(task)}
                      aria-label={
                        isCompleted
                          ? `Mark ${task.title} as pending`
                          : `Mark ${task.title} as completed`
                      }
                      className={`mt-0.5 flex h-5 w-5 items-center justify-center rounded border transition-colors ${
                        isCompleted
                          ? 'border-teal-600 bg-teal-600 text-white'
                          : 'border-slate-300 bg-white text-transparent hover:border-teal-600'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                  </td>
                  <td className="max-w-xs px-4 py-3.5 align-top">
                    <div
                      className={`font-medium ${
                        isCompleted
                          ? 'text-slate-400 line-through'
                          : 'text-navy-900'
                      }`}
                    >
                      {task.title}
                    </div>
                    {task.description && (
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        {task.description}
                      </p>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 align-top text-xs text-slate-600">
                    {task.course || '—'}
                  </td>
                  <td
                    className={`whitespace-nowrap px-4 py-3.5 align-top text-xs tabular-nums ${
                      effectiveStatus === 'overdue'
                        ? 'font-semibold text-rose-600'
                        : 'text-slate-600'
                    }`}
                  >
                    {formatDeadline(task.deadline)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 align-top">
                    <span
                      className={`inline-flex items-center rounded border px-2 py-0.5 text-xs font-medium ${priorityMeta.badgeClass}`}
                    >
                      {priorityMeta.label}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 align-top">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusMeta.badgeClass}`}
                    >
                      {statusMeta.label}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-right align-top">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit(task)}
                        className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-navy-800"
                        aria-label={`Edit ${task.title}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(task)}
                        className="rounded p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                        aria-label={`Delete ${task.title}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
