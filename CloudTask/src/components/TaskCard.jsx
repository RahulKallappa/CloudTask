import { Calendar, Check, Pencil, Trash2 } from 'lucide-react';
import {
  PRIORITY_META,
  STATUS_META,
  formatDeadline,
  getEffectiveStatus,
} from '../lib/taskUtils';

export default function TaskCard({ task, onToggleStatus, onEdit, onDelete }) {
  const effectiveStatus = getEffectiveStatus(task);
  const statusMeta = STATUS_META[effectiveStatus];
  const priorityMeta = PRIORITY_META[task.priority] || PRIORITY_META.medium;
  const isCompleted = task.status === 'completed';

  return (
    <article className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-4 shadow-sm transition-colors hover:border-slate-300">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <button
              type="button"
              onClick={() => onToggleStatus(task)}
              aria-label={
                isCompleted ? 'Mark task as pending' : 'Mark task as completed'
              }
              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                isCompleted
                  ? 'border-teal-600 bg-teal-600 text-white'
                  : 'border-slate-300 bg-white text-transparent hover:border-teal-600'
              }`}
            >
              <Check className="h-3.5 w-3.5" />
            </button>
            <div>
              <h3
                className={`text-sm font-semibold leading-snug ${
                  isCompleted
                    ? 'text-slate-400 line-through'
                    : 'text-navy-900'
                }`}
              >
                {task.title}
              </h3>
              {task.course && (
                <span className="mt-1 inline-block rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                  {task.course}
                </span>
              )}
            </div>
          </div>
          <span
            className={`inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${statusMeta.badgeClass}`}
          >
            {statusMeta.label}
          </span>
        </div>

        {task.description && (
          <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
            {task.description}
          </p>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-medium ${priorityMeta.badgeClass}`}
          >
            {priorityMeta.label}
          </span>
          <span
            className={`inline-flex items-center gap-1 text-xs tabular-nums ${
              effectiveStatus === 'overdue'
                ? 'font-medium text-rose-600'
                : 'text-slate-500'
            }`}
          >
            <Calendar className="h-3.5 w-3.5" />
            {formatDeadline(task.deadline)}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onEdit(task)}
            className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-navy-800"
            aria-label={`Edit ${task.title}`}
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(task)}
            className="rounded p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
            aria-label={`Delete ${task.title}`}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}
