import { Layers, CircleDashed, Clock3, CircleCheck, Plus, Search, CalendarDays, ListChecks } from 'lucide-react';
import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes, Link } from 'react-router-dom';
import './styles.css';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createTask, defaultTask, deleteTask, fetchSummary, fetchTasks, updateTask } from './features/tasks/taskApi.js';

const loginSchema = z.object({ email: z.string().trim().email('Enter a valid email'), password: z.string().min(8, 'Password must be at least 8 characters') });
const registerSchema = loginSchema.extend({ name: z.string().trim().min(2, 'Name must be at least 2 characters').max(50), confirmPassword: z.string() }).refine((value) => value.password === value.confirmPassword, { path: ['confirmPassword'], message: 'Passwords must match' });
const queryClient = new QueryClient();

function AuthPage({ mode }) {
  const register = mode === 'register';
  const navigate = useNavigate();
  const { signIn, signUp } = useAuth();
  const [serverError, setServerError] = useState('');
  const { register: field, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(register ? registerSchema : loginSchema), defaultValues: { name: '', email: '', password: '', confirmPassword: '' } });

  async function submit(values) {
    setServerError('');
    try {
      if (register) await signUp(values);
      else await signIn(values);
      navigate('/dashboard', { replace: true });
    } catch (error) {
      setServerError(error.response?.data?.error?.message || 'Unable to complete the request. Please try again.');
    }
  }

  const errorFor = (name) => errors[name] ? <span className="field-error" role="alert">{errors[name].message}</span> : null;
  return (
    <main className="auth-shell">
      <section className="auth-card" aria-labelledby="auth-title">
        <div className="brand-mark">TF</div>
        <p className="eyebrow">TASKFLOW</p>
        <h1 id="auth-title">{register ? 'Create your account' : 'Welcome back'}</h1>
        <p className="muted">{register ? 'Start organizing your work today.' : 'Sign in to manage your tasks.'}</p>
        <form className="auth-form" onSubmit={handleSubmit(submit)} noValidate>
          {register && <label>Name<input {...field('name')} autoComplete="name" />{errorFor('name')}</label>}
          <label>Email<input {...field('email')} type="email" autoComplete="email" />{errorFor('email')}</label>
          <label>Password<input {...field('password')} type="password" autoComplete={register ? 'new-password' : 'current-password'} />{errorFor('password')}</label>
          {register && <label>Confirm password<input {...field('confirmPassword')} type="password" autoComplete="new-password" />{errorFor('confirmPassword')}</label>}
          {serverError && <p className="server-error" role="alert">{serverError}</p>}
          <button className="button primary submit-button" disabled={isSubmitting}>{isSubmitting ? 'Please wait…' : register ? 'Create account' : 'Sign in'}</button>
        </form>
        <p className="switch-link">
          {register ? 'Already have an account? ' : 'New to TaskFlow? '}
          <Link to={register ? '/login' : '/register'}>{register ? 'Sign in' : 'Create an account'}</Link>
        </p>
      </section>
    </main>
  );
}

function Dashboard() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState({ search: '', status: '', priority: '', sort: 'dueDateAsc', page: 1, limit: 10 });
  const [form, setForm] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const tasksQuery = useQuery({ queryKey: ['tasks', filters], queryFn: () => fetchTasks(filters) });
  const summaryQuery = useQuery({ queryKey: ['task-summary'], queryFn: fetchSummary });
  const saveMutation = useMutation({ mutationFn: (value) => value.id ? updateTask(value) : createTask(value), onSuccess: () => { setForm(null); queryClient.invalidateQueries({ queryKey: ['tasks'] }); queryClient.invalidateQueries({ queryKey: ['task-summary'] }); } });
  const deleteMutation = useMutation({ mutationFn: deleteTask, onSuccess: () => { setDeleteId(null); queryClient.invalidateQueries({ queryKey: ['tasks'] }); queryClient.invalidateQueries({ queryKey: ['task-summary'] }); } });
  const tasks = tasksQuery.data?.data || [];
  const counts = summaryQuery.data?.data?.counts || {};
  const updateFilter = (key, value) => setFilters((current) => ({ ...current, [key]: value, page: 1 }));
  const submitTask = (event) => { event.preventDefault(); const data = Object.fromEntries(new FormData(event.currentTarget)); saveMutation.mutate(form.id ? { id: form.id, task: data } : data); };
  const total = summaryQuery.data?.data?.total;
  const progress = total ? Math.round(100 * counts.Completed / total) : 0;
  const metrics = [
    ['All tasks', '', Layers, total],
    ['Pending', 'Pending', CircleDashed, counts.Pending],
    ['In progress', 'In Progress', Clock3, counts['In Progress']],
    ['Completed', 'Completed', CircleCheck, counts.Completed],
  ];
  return (
    <main className="app-shell">
      <header className="topbar"><Link className="brand" to="/dashboard"><span className="brand-mark small"><ListChecks size={21} /></span>TaskFlow</Link><div className="user-actions"><span className="user-name">{user?.name}</span><button className="button secondary" onClick={async () => { await signOut(); navigate('/login', { replace: true }); }}>Log out</button></div></header>
      <section className="content">
        <div className="page-heading">
          <h1>My tasks</h1>
          <button className="button primary" onClick={() => setForm({ ...defaultTask })}><Plus size={18} />Add task</button>
        </div>
        <div className="summary-grid">
          {metrics.map(([label, status, Icon, value]) => (
            <button className="summary-card" key={label} aria-pressed={filters.status === status}
              onClick={() => updateFilter('status', status)}>
              <span className="metric-icon"><Icon size={20} /></span>
              <span>{label}</span>
              <strong>{value ?? '—'}</strong>
            </button>
          ))}
        </div>
        {total > 0 && <div className="completion">
          <span>{counts.Completed} of {total} tasks completed</span>
          <progress aria-label="Overall task completion" value={counts.Completed} max={total} />
          <strong>{progress}%</strong>
        </div>}
        <div className="summary-grid">{[['Total tasks', summaryQuery.data?.data?.total ?? '—'], ['Pending', counts.Pending ?? '—'], ['In progress', counts['In Progress'] ?? '—'], ['Completed', counts.Completed ?? '—']].map(([label, value]) => <article className="summary-card" key={label}><p>{label}</p><strong>{value}</strong></article>)}</div>
        <section className="panel task-panel"><div className="task-toolbar"><input aria-label="Search tasks" placeholder="Search by title" value={filters.search} onChange={(event) => updateFilter('search', event.target.value)} /><select aria-label="Filter status" value={filters.status} onChange={(event) => updateFilter('status', event.target.value)}><option value="">All statuses</option><option>Pending</option><option>In Progress</option><option>Completed</option></select><select aria-label="Filter priority" value={filters.priority} onChange={(event) => updateFilter('priority', event.target.value)}><option value="">All priorities</option><option>Low</option><option>Medium</option><option>High</option></select><select aria-label="Sort tasks" value={filters.sort} onChange={(event) => updateFilter('sort', event.target.value)}><option value="dueDateAsc">Due date ↑</option><option value="dueDateDesc">Due date ↓</option><option value="createdDesc">Recently created</option></select></div>{tasksQuery.isLoading ? <p className="state-text">Loading tasks…</p> : tasksQuery.isError ? <p className="server-error">Could not load tasks. <button className="text-button" onClick={() => tasksQuery.refetch()}>Retry</button></p> : tasks.length === 0 ? <div className="empty-panel"><h2>No tasks found</h2><p className="muted">Create a task or adjust your filters.</p><button className="button primary" onClick={() => setForm({ ...defaultTask })}>Create task</button></div> : <div className="task-list">{tasks.map((task) => <article className="task-row" key={task._id}><div><h2>{task.title}</h2><p className="muted">{task.description || 'No description'}</p></div><span className="badge">{task.status}</span><span className="priority">{task.priority}</span><time>{task.dueDate}</time><div className="row-actions"><button className="text-button" onClick={() => setForm({ ...task, id: task._id })}>Edit</button><button className="text-button danger-text" onClick={() => setDeleteId(task._id)}>Delete</button></div></article>)}</div>}{tasksQuery.data?.meta?.totalPages > 1 && <div className="pagination"><button className="button secondary" disabled={filters.page <= 1} onClick={() => setFilters((value) => ({ ...value, page: value.page - 1 }))}>Previous</button><span>Page {filters.page} of {tasksQuery.data.meta.totalPages}</span><button className="button secondary" disabled={filters.page >= tasksQuery.data.meta.totalPages} onClick={() => setFilters((value) => ({ ...value, page: value.page + 1 }))}>Next</button></div>}</section>
      </section>
      {form && <div className="modal-backdrop"><form className="modal" onSubmit={submitTask}><div className="modal-heading"><h2>{form.id ? 'Edit task' : 'Add task'}</h2><button type="button" className="close-button" onClick={() => setForm(null)}>×</button></div><label>Title<input name="title" defaultValue={form.title} required minLength="3" maxLength="100" /></label><label>Description<textarea name="description" defaultValue={form.description} maxLength="1000" /></label><div className="form-grid"><label>Status<select name="status" defaultValue={form.status}><option>Pending</option><option>In Progress</option><option>Completed</option></select></label><label>Priority<select name="priority" defaultValue={form.priority}><option>Low</option><option>Medium</option><option>High</option></select></label></div><label>Due date<input name="dueDate" type="date" defaultValue={form.dueDate} required /></label>{saveMutation.isError && <p className="server-error">Unable to save task.</p>}<div className="modal-actions"><button type="button" className="button secondary" onClick={() => setForm(null)}>Cancel</button><button className="button primary" disabled={saveMutation.isPending}>{saveMutation.isPending ? 'Saving…' : 'Save task'}</button></div></form></div>}
      {deleteId && <div className="modal-backdrop"><section className="modal confirm-modal"><h2>Delete task?</h2><p className="muted">This action cannot be undone.</p><div className="modal-actions"><button className="button secondary" onClick={() => setDeleteId(null)}>Cancel</button><button className="button danger" disabled={deleteMutation.isPending} onClick={() => deleteMutation.mutate(deleteId)}>Delete</button></div></section></div>}
    </main>
  );
}

function App() {
  const { user, loading } = useAuth();
  if (loading) return <main className="auth-shell"><p className="muted">Loading session…</p></main>;
  return <Routes><Route path="/" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} /><Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <AuthPage mode="login" />} /><Route path="/register" element={user ? <Navigate to="/dashboard" replace /> : <AuthPage mode="register" />} /><Route path="/dashboard" element={user ? <Dashboard /> : <Navigate to="/login" replace />} /><Route path="*" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} /></Routes>;
}

createRoot(document.getElementById('root')).render(<StrictMode><QueryClientProvider client={queryClient}><BrowserRouter><AuthProvider><App /></AuthProvider></BrowserRouter></QueryClientProvider></StrictMode>);
