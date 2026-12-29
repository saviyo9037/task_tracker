import api from '../../lib/api.js';

export const defaultTask = { title: '', description: '', status: 'Pending', priority: 'Medium', dueDate: '' };
export const fetchTasks = async (params) => {
  const cleanParams = Object.fromEntries(Object.entries(params).filter(([, value]) => value !== '' && value !== undefined && value !== null));
  return (await api.get('/tasks', { params: cleanParams })).data;
};
export const fetchTask = async (id) => (await api.get('/tasks/' + id)).data.data;
export const fetchSummary = async () => (await api.get('/tasks/summary')).data;
export const createTask = async (task) => (await api.post('/tasks', task)).data;
export const updateTask = async ({ id, task }) => (await api.put(`/tasks/${id}`, task)).data;
export const deleteTask = async (id) => api.delete(`/tasks/${id}`);
