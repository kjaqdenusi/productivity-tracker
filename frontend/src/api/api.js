const BASE_URL = '/api';

const request = async (path, options = {}) => {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const response = await fetch(`${BASE_URL}${path}`, { ...options, headers });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'Request failed');
  }
  return response.json();
};

// Auth
export const getMe = () => request('/auth/me');
export const saveOnboarding = (goals) => request('/auth/onboarding', { method: 'POST', body: JSON.stringify({ goals }) });

// Tasks
export const getTasks   = ()                 => request('/tasks');
export const createTask = (title, desc)      => request('/tasks', { method: 'POST', body: JSON.stringify({ title, description: desc }) });
export const updateTask = (id, title, desc)  => request(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify({ title, description: desc }) });
export const deleteTask = (id)               => request(`/tasks/${id}`, { method: 'DELETE' });

// Habits
export const getHabits    = ()                 => request('/habits');
export const createHabit  = (title, desc)      => request('/habits', { method: 'POST', body: JSON.stringify({ title, description: desc }) });
export const updateHabit  = (id, title, desc)  => request(`/habits/${id}`, { method: 'PUT', body: JSON.stringify({ title, description: desc }) });
export const deleteHabit  = (id)               => request(`/habits/${id}`, { method: 'DELETE' });
export const logHabit     = (id, date)         => request(`/habits/${id}/log`, { method: 'POST', body: JSON.stringify({ completionDate: date }) });
export const getHabitLogs = ()                 => request('/habits/logs');
