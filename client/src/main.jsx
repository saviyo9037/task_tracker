import TaskDetails from './features/tasks/TaskDetails.jsx';
import TaskDialogs from './features/tasks/TaskDialogs.jsx';
import { Skeleton, PendingLabel, SessionSkeleton } from './components/ui/Skeleton.jsx';
import TaskTableSkeleton from './features/tasks/TaskTableSkeleton.jsx';
import { Layers, CircleDashed, Clock3, CircleCheck, Plus, CalendarDays, ListChecks } from 'lucide-react';
import Sidebar from './components/sidebar/Sidebar.jsx';
import TaskToolbar from './features/tasks/TaskToolbar.jsx';
import { Button } from './components/ui/index.js';
import { TaskTable } from './features/tasks/TaskTable.jsx';
import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes, Link } from 'react-router-dom';
import './styles.css';
import './workspace.css';
import './night.css';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registrationFormSchema, loginSchema } from '../../shared/validation.js';
import { useNavigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider, useMutation, useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query';
import { createTask, defaultTask, deleteTask, fetchSummary, fetchTasks, updateTask } from './features/tasks/taskApi.js';

const queryClient = new QueryClient();

function AuthPage({ mode }) {
  const register = mode === 'register';
  const navigate = useNavigate();
  const { signIn, signUp, sessionExpired, clearSessionExpired } = useAuth();
  const [serverError, setServerError] = useState('');
  const { register: field, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(register ? registrationFormSchema : loginSchema), shouldUnregister: true });

  async function submit(values) {
    setServerError('');
    clearSessionExpired();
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
        <Link className="brand" to="/"><span className="brand-mark"><ListChecks /></span>TaskFlow</Link>
        <h1 id="auth-title">{register ? 'Create your account' : 'Welcome back'}</h1>
        <p className="muted">{register ? 'Start organizing your work today.' : 'Sign in to manage your tasks.'}</p>
        {!register && sessionExpired && <p className="muted" role="status">Your session expired. Please sign in again.</p>}
        <form className="auth-form" onChange={() => setServerError('')} onSubmit={handleSubmit(submit)} noValidate>
          {register && <label>Name<input {...field('name')} autoComplete="name" />{errorFor('name')}</label>}
          <label>Email<input {...field('email')} type="email" autoComplete="email" />{errorFor('email')}</label>
          <label>Password<input {...field('password')} type="password" autoComplete={register ? 'new-password' : 'current-password'} />{errorFor('password')}</label>
          {register && <label>Confirm password<input {...field('confirmPassword')} type="password" autoComplete="new-password" />{errorFor('confirmPassword')}</label>}
          {serverError && <p className="server-error" role="alert">{serverError}</p>}
          <button className="button primary submit-button" disabled={isSubmitting}>{isSubmitting ? <PendingLabel busy>Please wait…</PendingLabel> : register ? 'Create account' : 'Sign in'}</button>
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
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState({ search: '', status: '', priority: '', sort: 'dueDateAsc', limit: 10 });
  const [form, setForm] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const tasksQuery = useInfiniteQuery({
    queryKey: ['tasks', 'infinite', filters],
    initialPageParam: 1,
    queryFn: ({ pageParam }) => fetchTasks({ ...filters, page: pageParam }),
    getNextPageParam: ({ meta }) => meta.page < meta.totalPages ? meta.page + 1 : undefined,
    gcTime: 0,
  });
  const summaryQuery = useQuery({ queryKey: ['task-summary'], queryFn: fetchSummary });
  const saveMutation = useMutation({ mutationFn: (value) => value.id ? updateTask(value) : createTask(value), onSuccess: () => { setForm(null); queryClient.invalidateQueries({ queryKey: ['tasks'] }); queryClient.invalidateQueries({ queryKey: ['task-summary'] }); } });
  const deleteMutation = useMutation({ mutationFn: deleteTask, onSuccess: () => { setDeleteId(null); queryClient.invalidateQueries({ queryKey: ['tasks'] }); queryClient.invalidateQueries({ queryKey: ['task-summary'] }); } });
  const tasks = tasksQuery.data?.pages.flatMap(page => page.data) ?? [];
  const counts = summaryQuery.data?.data?.counts || {};
  const updateFilter = (key, value) => setFilters((current) => ({ ...current, [key]: value }));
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
      <Sidebar loading={summaryQuery.isPending} metrics={metrics} selectedStatus={filters.status}
        onStatus={status => updateFilter('status', status)}
        resetFilters={() => setFilters(current => ({ ...current, search: '', status: '', priority: '' }))} />
      <section className="content">
        <div className="page-heading">
          <div>
            <p className="today"><CalendarDays size={15} />{new Intl.DateTimeFormat('en', {
              weekday: 'long', month: 'long', day: 'numeric',
            }).format(new Date())}</p>
            <h1>My tasks</h1>
          </div>
          <Button className="button primary" onClick={() => setForm({ ...defaultTask })}><Plus size={18} />Add task</Button>
        </div>
        <div className="summary-grid" role="group" aria-label="Filter by task status">
          {metrics.map(([label, status, Icon, value]) => (
            <button className="summary-card" key={label} aria-pressed={filters.status === status}
              onClick={() => updateFilter('status', status)}>
              <span className="metric-icon"><Icon size={20} /></span>
              <span>{label}</span>
              <strong>{summaryQuery.isPending ? <Skeleton /> : value ?? '—'}</strong>
            </button>
          ))}
        </div>
        {summaryQuery.isError ? (
          <button className="text-button" onClick={() => summaryQuery.refetch()}>Retry task counts</button>
        ) : total > 0 && (
          <div className="completion">
            <span>Overall progress</span>
            <progress aria-label="Overall task completion" value={counts.Completed} max={total} />
            <strong>{progress}%</strong>
          </div>
        )}
        <section className="panel task-panel">
          <TaskToolbar filters={filters} updateFilter={updateFilter} />
          {tasksQuery.isPending ? <TaskTableSkeleton rows={filters.limit} /> : tasksQuery.isError && !tasksQuery.data ? <p className="server-error">Could not load tasks. <button className="text-button" onClick={() => tasksQuery.refetch()}>Retry</button></p> : tasks.length === 0 ? <div className="empty-panel"><h2>No tasks found</h2><p className="muted">Create a task or adjust your filters.</p><button className="button primary" onClick={() => setForm({ ...defaultTask })}>Create task</button></div> : <TaskTable query={tasksQuery} tasks={tasks} edit={task => setForm({ ...task, id: task._id })} remove={setDeleteId} />}
        </section>
      </section>
      <TaskDialogs {...{ form, deleteId, setForm, setDeleteId, saveMutation, deleteMutation }} />
    </main>
  );
}

function App() {
  const { user, loading } = useAuth();
  if (loading) return <SessionSkeleton />;
  return <Routes><Route path="/" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} /><Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <AuthPage mode="login" />} /><Route path="/register" element={user ? <Navigate to="/dashboard" replace /> : <AuthPage mode="register" />} /><Route path="/dashboard" element={user ? <Dashboard /> : <Navigate to="/login" replace />} /><Route path="/tasks/:id" element={user ? <TaskDetails /> : <Navigate to="/login" replace />} /><Route path="*" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} /></Routes>;
}

createRoot(document.getElementById('root')).render(<StrictMode><QueryClientProvider client={queryClient}><BrowserRouter><AuthProvider><App /></AuthProvider></BrowserRouter></QueryClientProvider></StrictMode>);
