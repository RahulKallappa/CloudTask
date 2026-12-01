import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import Dashboard from '../components/Dashboard';

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: {
      id: 'user-1',
      email: 'student@university.edu',
      user_metadata: { full_name: 'Riya Patel' },
    },
  }),
}));

vi.mock('../lib/taskService', () => ({
  fetchTasks: vi.fn(() =>
    Promise.resolve([
      {
        id: '1',
        title: 'Cloud Project Demo',
        course: 'CS402',
        priority: 'high',
        status: 'pending',
        deadline: '2099-04-01',
      },
      {
        id: '2',
        title: 'Database Schema Quiz',
        course: 'CS301',
        priority: 'medium',
        status: 'completed',
        deadline: '2099-03-20',
      },
    ])
  ),
  createTask: vi.fn(),
  updateTask: vi.fn(),
  toggleTaskStatus: vi.fn(),
  deleteTask: vi.fn(),
}));

describe('Dashboard component', () => {
  it('displays personalized greeting, task statistics, and upcoming deadlines', async () => {
    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    );

    expect(screen.getByText(/welcome back, riya patel/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('50%')).toBeInTheDocument();
      expect(screen.getAllByText('Cloud Project Demo').length).toBeGreaterThan(0);
    });
  });
});
