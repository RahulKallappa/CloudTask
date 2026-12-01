import { describe, expect, it } from 'vitest';
import {
  computeTaskStats,
  filterAndSortTasks,
  formatDeadline,
  getEffectiveStatus,
  isTaskDueSoon,
  isTaskOverdue,
} from '../lib/taskUtils';

const sampleTasks = [
  {
    id: '1',
    title: 'Cloud Architecture Lab',
    description: 'Deploy React app to Vercel',
    course: 'CS402',
    priority: 'high',
    status: 'pending',
    deadline: '2026-12-01',
    created_at: '2026-11-28T10:00:00Z',
  },
  {
    id: '2',
    title: 'DBMS Normalization Assignment',
    description: 'Convert ER diagram to 3NF',
    course: 'CS301',
    priority: 'medium',
    status: 'pending',
    deadline: '2026-12-05',
    created_at: '2026-11-29T10:00:00Z',
  },
  {
    id: '3',
    title: 'GitHub Actions Setup',
    description: 'Add CI workflow YAML',
    course: 'SE310',
    priority: 'low',
    status: 'completed',
    deadline: '2026-12-02',
    created_at: '2026-11-27T10:00:00Z',
  },
];

describe('taskUtils', () => {
  const today = '2026-12-03';

  it('detects overdue tasks accurately', () => {
    expect(isTaskOverdue(sampleTasks[0], today)).toBe(true);
    expect(isTaskOverdue(sampleTasks[1], today)).toBe(false);
    expect(isTaskOverdue(sampleTasks[2], today)).toBe(false);
  });

  it('detects tasks due within 3 days accurately', () => {
    expect(isTaskDueSoon(sampleTasks[0], today, 3)).toBe(false);
    expect(isTaskDueSoon(sampleTasks[1], today, 3)).toBe(true);
    expect(isTaskDueSoon(sampleTasks[2], today, 3)).toBe(false);
  });

  it('computes effective status for pending, completed, and overdue tasks', () => {
    expect(getEffectiveStatus(sampleTasks[0], today)).toBe('overdue');
    expect(getEffectiveStatus(sampleTasks[1], today)).toBe('pending');
    expect(getEffectiveStatus(sampleTasks[2], today)).toBe('completed');
  });

  it('computes task statistics and completion rate', () => {
    const stats = computeTaskStats(sampleTasks, today);
    expect(stats).toEqual({
      total: 3,
      pending: 2,
      completed: 1,
      overdue: 1,
      dueSoon: 1,
      completionRate: 33,
    });
  });

  it('filters tasks by search query, status, and priority', () => {
    const byCourse = filterAndSortTasks(
      sampleTasks,
      { search: 'cs301' },
      today
    );
    expect(byCourse).toHaveLength(1);
    expect(byCourse[0].id).toBe('2');

    const overdueOnly = filterAndSortTasks(
      sampleTasks,
      { status: 'overdue' },
      today
    );
    expect(overdueOnly).toHaveLength(1);
    expect(overdueOnly[0].id).toBe('1');

    const highPriority = filterAndSortTasks(
      sampleTasks,
      { priority: 'high' },
      today
    );
    expect(highPriority).toHaveLength(1);
    expect(highPriority[0].id).toBe('1');
  });

  it('sorts tasks by deadline and priority', () => {
    const byDeadline = filterAndSortTasks(
      sampleTasks,
      { sortBy: 'deadline_asc' },
      today
    );
    expect(byDeadline.map((t) => t.id)).toEqual(['1', '3', '2']);

    const byPriority = filterAndSortTasks(
      sampleTasks,
      { sortBy: 'priority_desc' },
      today
    );
    expect(byPriority.map((t) => t.id)).toEqual(['1', '2', '3']);
  });

  it('formats deadline strings cleanly', () => {
    expect(formatDeadline('')).toBe('No deadline');
    expect(formatDeadline(null)).toBe('No deadline');
    expect(formatDeadline('2026-12-05')).toContain('2026');
  });
});
