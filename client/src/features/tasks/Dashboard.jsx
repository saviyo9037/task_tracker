import { useEffect, useState } from 'react';
import {
  CircleCheck,
  CircleDashed,
  Clock3,
  Layers,
  Plus,
  CalendarDays,
} from 'lucide-react';
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import Sidebar from '../../components/sidebar/Sidebar.jsx';
import { Button } from '../../components/ui/index.js';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import TaskDialogs from './TaskDialogs.jsx';
import TaskTableSkeleton from './TaskTableSkeleton.jsx';
import TaskToolbar from './TaskToolbar.jsx';
import { TaskTable } from './TaskTable.jsx';
import {
  createTask,
  defaultTask,
  deleteTask,
  fetchSummary,
  fetchTasks,
  updateTask,
} from './taskApi.js';

export default function Dashboard() {
  const queryClient = useQueryClient();
  const [pageSize, setPageSize] = useState(() =>
    window.matchMedia('(max-width: 767px)').matches ? 5 : 10,
  );
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    priority: '',
    sort: 'dueDateAsc',
  });
  const [form, setForm] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 767px)');
    const updatePageSize = (event) => setPageSize(event.matches ? 5 : 10);
    media.addEventListener('change', updatePageSize);
    return () => media.removeEventListener('change', updatePageSize);
  }, []);

  const tasksQuery = useInfiniteQuery({
    queryKey: ['tasks', 'infinite', filters, pageSize],
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      fetchTasks({ ...filters, page: pageParam, limit: pageSize }),
    getNextPageParam: ({ meta }) =>
      meta.page < meta.totalPages ? meta.page + 1 : undefined,
    gcTime: 0,
  });
  const summaryQuery = useQuery({
    queryKey: ['task-summary'],
    queryFn: fetchSummary,
  });
  const saveMutation = useMutation({
    mutationFn: (value) => (value.id ? updateTask(value) : createTask(value)),
    onSuccess: () => {
      setForm(null);
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['task-summary'] });
    },
  });
  const deleteMutation = useMutation({
    mutationFn: deleteTask,
    onSuccess: () => {
      setDeleteId(null);
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['task-summary'] });
    },
  });

  const tasks = tasksQuery.data?.pages.flatMap((page) => page.data) ?? [];
  const counts = summaryQuery.data?.data?.counts || {};
  const updateFilter = (key, value) =>
    setFilters((current) => ({ ...current, [key]: value }));
  const total = summaryQuery.data?.data?.total;
  const progress = total ? Math.round((100 * counts.Completed) / total) : 0;
  const metrics = [
    ['All tasks', '', Layers, total],
    ['Pending', 'Pending', CircleDashed, counts.Pending],
    ['In progress', 'In Progress', Clock3, counts['In Progress']],
    ['Completed', 'Completed', CircleCheck, counts.Completed],
  ];

  return (
    <main className="app-shell">
      <Sidebar
        loading={summaryQuery.isPending}
        metrics={metrics}
        selectedStatus={filters.status}
        onStatus={(status) => updateFilter('status', status)}
        resetFilters={() =>
          setFilters((current) => ({
            ...current,
            search: '',
            status: '',
            priority: '',
          }))
        }
      />
      <section className="content">
        <div className="page-heading">
          <div>
            <p className="today">
              <CalendarDays size={15} />
              {new Intl.DateTimeFormat('en', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
              }).format(new Date())}
            </p>
            <h1>My tasks</h1>
          </div>
          <Button
            className="button primary"
            onClick={() => setForm({ ...defaultTask })}
          >
            <Plus size={18} /> Add task
          </Button>
        </div>

        <div
          className="summary-grid"
          role="group"
          aria-label="Filter by task status"
        >
          {metrics.map(([label, status, Icon, value]) => (
            <button
              className="summary-card"
              key={label}
              aria-pressed={filters.status === status}
              onClick={() => updateFilter('status', status)}
            >
              <span className="metric-icon">
                <Icon size={20} />
              </span>
              <span>{label}</span>
              <strong>
                {summaryQuery.isPending ? <Skeleton /> : (value ?? '—')}
              </strong>
            </button>
          ))}
        </div>

        {summaryQuery.isError ? (
          <button
            className="text-button"
            onClick={() => summaryQuery.refetch()}
          >
            Retry task counts
          </button>
        ) : (
          total > 0 && (
            <div className="completion">
              <span>Overall progress</span>
              <progress
                aria-label="Overall task completion"
                value={counts.Completed}
                max={total}
              />
              <strong>{progress}%</strong>
            </div>
          )
        )}

        <section className="panel task-panel">
          <TaskToolbar filters={filters} updateFilter={updateFilter} />
          {tasksQuery.isPending ? (
            <TaskTableSkeleton rows={pageSize} />
          ) : tasksQuery.isError && !tasksQuery.data ? (
            <p className="server-error">
              Could not load tasks.{' '}
              <button
                className="text-button"
                onClick={() => tasksQuery.refetch()}
              >
                Retry
              </button>
            </p>
          ) : tasks.length === 0 ? (
            <div className="empty-panel">
              <h2>No tasks found</h2>
              <p className="muted">Create a task or adjust your filters.</p>
              <button
                className="button primary"
                onClick={() => setForm({ ...defaultTask })}
              >
                Create task
              </button>
            </div>
          ) : (
            <TaskTable
              query={tasksQuery}
              tasks={tasks}
              pageSize={pageSize}
              edit={(task) => setForm({ ...task, id: task._id })}
              remove={setDeleteId}
            />
          )}
        </section>
      </section>
      <TaskDialogs
        form={form}
        deleteId={deleteId}
        setForm={setForm}
        setDeleteId={setDeleteId}
        saveMutation={saveMutation}
        deleteMutation={deleteMutation}
      />
    </main>
  );
}
