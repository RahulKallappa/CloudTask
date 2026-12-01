export const PRIORITY_ORDER = {
  high: 3,
  medium: 2,
  low: 1,
};

export const PRIORITY_META = {
  high: {
    label: 'High',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
  },
  medium: {
    label: 'Medium',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  low: {
    label: 'Low',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  },
};

export const STATUS_META = {
  completed: {
    label: 'Completed',
    badgeClass: 'bg-teal-50 text-teal-700 border-teal-200',
  },
  pending: {
    label: 'Pending',
    badgeClass: 'bg-navy-50 text-navy-800 border-navy-100',
  },
  overdue: {
    label: 'Overdue',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
  },
};

export function getTodayISODate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isTaskOverdue(task, todayISO = getTodayISODate()) {
  if (!task || task.status === 'completed' || !task.deadline) {
    return false;
  }
  return task.deadline < todayISO;
}

export function isTaskDueSoon(task, todayISO = getTodayISODate(), days = 3) {
  if (!task || task.status === 'completed' || !task.deadline) {
    return false;
  }
  if (task.deadline < todayISO) {
    return false;
  }
  const [y, m, d] = todayISO.split('-').map(Number);
  const limitDate = new Date(y, m - 1, d + days);
  const limitISO = getTodayISODate(limitDate);
  return task.deadline <= limitISO;
}

export function getEffectiveStatus(task, todayISO = getTodayISODate()) {
  if (task?.status === 'completed') return 'completed';
  if (isTaskOverdue(task, todayISO)) return 'overdue';
  return 'pending';
}

export function computeTaskStats(tasks = [], todayISO = getTodayISODate()) {
  const total = tasks.length;
  let completed = 0;
  let pending = 0;
  let overdue = 0;
  let dueSoon = 0;

  for (const task of tasks) {
    if (task.status === 'completed') {
      completed += 1;
    } else {
      pending += 1;
      if (isTaskOverdue(task, todayISO)) {
        overdue += 1;
      } else if (isTaskDueSoon(task, todayISO)) {
        dueSoon += 1;
      }
    }
  }

  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  return {
    total,
    pending,
    completed,
    overdue,
    dueSoon,
    completionRate,
  };
}

export function filterAndSortTasks(
  tasks = [],
  { search = '', status = 'all', priority = 'all', sortBy = 'deadline_asc' } = {},
  todayISO = getTodayISODate()
) {
  const query = search.trim().toLowerCase();

  const filtered = tasks.filter((task) => {
    if (query) {
      const haystack = `${task.title || ''} ${task.description || ''} ${
        task.course || ''
      }`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    if (status === 'completed' && task.status !== 'completed') return false;
    if (status === 'pending' && task.status !== 'pending') return false;
    if (status === 'overdue' && !isTaskOverdue(task, todayISO)) return false;

    if (priority !== 'all' && task.priority !== priority) return false;

    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === 'deadline_asc') {
      if (!a.deadline && !b.deadline) return 0;
      if (!a.deadline) return 1;
      if (!b.deadline) return -1;
      return a.deadline.localeCompare(b.deadline);
    }
    if (sortBy === 'deadline_desc') {
      if (!a.deadline && !b.deadline) return 0;
      if (!a.deadline) return 1;
      if (!b.deadline) return -1;
      return b.deadline.localeCompare(a.deadline);
    }
    if (sortBy === 'priority_desc') {
      return (PRIORITY_ORDER[b.priority] || 0) - (PRIORITY_ORDER[a.priority] || 0);
    }
    if (sortBy === 'created_desc') {
      return (b.created_at || '').localeCompare(a.created_at || '');
    }
    return 0;
  });

  return sorted;
}

export function formatDeadline(deadline) {
  if (!deadline) return 'No deadline';
  const parts = deadline.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return deadline;
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
