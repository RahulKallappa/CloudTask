import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Tasks from '../pages/Tasks';

const mockTasks = [
  {
    id: '1',
    user_id: 'user-1',
    title: 'Cloud Security Essay',
    description: 'Write about IAM and RLS',
    course: 'CS402',
    priority: 'high',
    status: 'pending',
    deadline: '2099-03-10',
    created_at: '2026-12-01T00:00:00Z',
  },
  {
    id: '2',
    user_id: 'user-1',
    title: 'SQL Lab Sheet',
    description: 'Practice joins and indexes',
    course: 'CS301',
    priority: 'low',
    status: 'completed',
    deadline: '2099-03-15',
    created_at: '2026-12-01T00:00:00Z',
  },
];

const mockCreateTask = vi.fn();
const mockToggleTaskStatus = vi.fn();

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 'user-1', email: 'student@university.edu' },
  }),
}));

vi.mock('../lib/taskService', () => ({
  fetchTasks: vi.fn(() => Promise.resolve(mockTasks)),
  createTask: (...args) => mockCreateTask(...args),
  updateTask: vi.fn(),
  toggleTaskStatus: (...args) => mockToggleTaskStatus(...args),
  deleteTask: vi.fn(),
}));

describe('Tasks page integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('loads tasks, filters by search, and creates a new task', async () => {
    const user = userEvent.setup();
    mockCreateTask.mockResolvedValue({
      id: '3',
      user_id: 'user-1',
      title: 'Docker Lab',
      description: '',
      course: 'SE310',
      priority: 'medium',
      status: 'pending',
      deadline: null,
      created_at: '2026-12-01T12:00:00Z',
    });

    render(
      <MemoryRouter>
        <Tasks />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getAllByText('Cloud Security Essay').length).toBeGreaterThan(0);
    });

    await user.type(screen.getByLabelText(/search tasks/i), 'SQL');
    expect(screen.queryAllByText('Cloud Security Essay')).toHaveLength(0);
    expect(screen.getAllByText('SQL Lab Sheet').length).toBeGreaterThan(0);

    await user.clear(screen.getByLabelText(/search tasks/i));
    await user.click(screen.getByRole('button', { name: /add task/i }));
    await user.type(screen.getByLabelText(/task title/i), 'Docker Lab');
    await user.click(screen.getByRole('button', { name: /create task/i }));

    await waitFor(() => {
      expect(mockCreateTask).toHaveBeenCalledWith(
        'user-1',
        expect.objectContaining({ title: 'Docker Lab' })
      );
      expect(screen.getAllByText('Docker Lab').length).toBeGreaterThan(0);
    });
  });
});
