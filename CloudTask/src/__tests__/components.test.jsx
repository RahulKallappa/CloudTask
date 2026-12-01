import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import Login from '../pages/Login';
import Register from '../pages/Register';

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: null,
    loading: false,
    isConfigured: true,
    signIn: vi.fn(),
    signUp: vi.fn(),
    signOut: vi.fn(),
  }),
}));

describe('CloudTask UI components', () => {
  it('renders TaskCard details and triggers toggle, edit, and delete', async () => {
    const user = userEvent.setup();
    const onToggleStatus = vi.fn();
    const onEdit = vi.fn();
    const onDelete = vi.fn();

    const task = {
      id: 't1',
      title: 'Finish OS Assignment',
      description: 'Read chapter 5',
      course: 'CS204',
      priority: 'high',
      status: 'pending',
      deadline: '2099-05-01',
    };

    render(
      <TaskCard
        task={task}
        onToggleStatus={onToggleStatus}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    );

    expect(screen.getByText('Finish OS Assignment')).toBeInTheDocument();
    expect(screen.getByText('CS204')).toBeInTheDocument();
    expect(screen.getByText('High')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /mark task as completed/i }));
    expect(onToggleStatus).toHaveBeenCalledWith(task);

    await user.click(screen.getByRole('button', { name: /edit finish os assignment/i }));
    expect(onEdit).toHaveBeenCalledWith(task);

    await user.click(screen.getByRole('button', { name: /delete finish os assignment/i }));
    expect(onDelete).toHaveBeenCalledWith(task);
  });

  it('validates and submits TaskModal form', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const onClose = vi.fn();

    render(
      <TaskModal
        isOpen={true}
        initialTask={null}
        onClose={onClose}
        onSubmit={onSubmit}
        saving={false}
      />
    );

    await user.type(screen.getByLabelText(/task title/i), 'Prepare Viva Slides');
    await user.type(screen.getByLabelText(/course/i), 'CS402');
    await user.selectOptions(screen.getByLabelText(/priority/i), 'high');
    await user.click(screen.getByRole('button', { name: /create task/i }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Prepare Viva Slides',
        course: 'CS402',
        priority: 'high',
        status: 'pending',
      })
    );
  });

  it('renders Login and Register forms with links', () => {
    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );
    expect(screen.getByText('Sign in to your account')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /create a student account/i })).toBeInTheDocument();

    render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>
    );
    expect(screen.getByText('Create your student account')).toBeInTheDocument();
    expect(screen.getByLabelText(/confirm password/i)).toBeInTheDocument();
  });
});
