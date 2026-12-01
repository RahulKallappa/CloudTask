import { isSupabaseConfigured, supabase } from './supabase';

function assertConfigured() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.'
    );
  }
}

export async function fetchTasks(userId) {
  assertConfigured();
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('user_id', userId)
    .order('deadline', { ascending: true, nullsFirst: false })
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function createTask(userId, taskInput) {
  assertConfigured();
  const payload = {
    user_id: userId,
    title: taskInput.title.trim(),
    description: (taskInput.description || '').trim(),
    course: (taskInput.course || '').trim(),
    priority: taskInput.priority || 'medium',
    status: taskInput.status || 'pending',
    deadline: taskInput.deadline || null,
  };

  const { data, error } = await supabase
    .from('tasks')
    .insert([payload])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateTask(taskId, userId, updates) {
  assertConfigured();
  const payload = {
    ...(updates.title !== undefined ? { title: updates.title.trim() } : {}),
    ...(updates.description !== undefined
      ? { description: updates.description.trim() }
      : {}),
    ...(updates.course !== undefined ? { course: updates.course.trim() } : {}),
    ...(updates.priority !== undefined ? { priority: updates.priority } : {}),
    ...(updates.status !== undefined ? { status: updates.status } : {}),
    ...(updates.deadline !== undefined
      ? { deadline: updates.deadline || null }
      : {}),
  };

  const { data, error } = await supabase
    .from('tasks')
    .update(payload)
    .eq('id', taskId)
    .eq('user_id', userId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function toggleTaskStatus(task, userId) {
  const nextStatus = task.status === 'completed' ? 'pending' : 'completed';
  return updateTask(task.id, userId, { status: nextStatus });
}

export async function deleteTask(taskId, userId) {
  assertConfigured();
  const { error } = await supabase
    .from('tasks')
    .delete()
    .eq('id', taskId)
    .eq('user_id', userId);

  if (error) throw error;
}
