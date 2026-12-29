import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateTask } from './taskApi.js';
import { CalendarDays, ChevronDown, LoaderCircle, Pencil, Trash2 } from 'lucide-react';

function compactDueDate(value) {
  const [year, month, day] = value.split('-').map(Number);
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', timeZone: 'UTC' })
    .format(new Date(Date.UTC(year, month - 1, day)));
}

function TaskStatus({ task }) {
  const cache = useQueryClient();
  const mutation = useMutation({
    mutationFn: status => {
      const { title, description, priority, dueDate } = task;
      return updateTask({ id: task._id, task: { title, description, priority, dueDate, status } });
    },
    onSuccess: () => Promise.all([
      cache.invalidateQueries({ queryKey: ['tasks'] }),
      cache.invalidateQueries({ queryKey: ['task-summary'] }),
    ]),
  });
  const status = mutation.isPending ? mutation.variables : task.status;
  return (
    <div className="task-status">
      <label className="status-picker">
        <span className="badge" data-status={status} aria-hidden="true">
          {status}
          {mutation.isPending ? <LoaderCircle size={14} /> : <ChevronDown size={14} />}
        </span>
        <select aria-label={'Status of ' + task.title} value={status}
          disabled={mutation.isPending}
          onChange={event => mutation.mutate(event.target.value)}>
          <option>Pending</option>
          <option>In Progress</option>
          <option>Completed</option>
        </select>
      </label>
      {mutation.isError && <small role="alert">Could not save status. Try again.</small>}
    </div>
  );
}

export const columns = [
  { accessorKey: 'title', header: 'Task', cell: ({ row, table }) => (
    <><h2><button className="task-link" aria-haspopup="dialog" onClick={() => table.options.meta.preview(row.original)}>{row.original.title}</button></h2><p className="muted">{row.original.description}</p></>
  ) },
  { accessorKey: 'status', header: 'Status', cell: ({ row }) =>
    <TaskStatus task={row.original} /> },
  { accessorKey: 'priority', header: 'Priority', cell: ({ getValue }) =>
    <span className="priority" data-level={getValue()}>{getValue()}</span> },
  { accessorKey: 'dueDate', header: 'Due date', cell: ({ getValue }) =>
    <time dateTime={getValue()} aria-label={'Due ' + getValue()}>
      <CalendarDays size={15} />
      <span className="desktop-date">{getValue()}</span>
      <span className="compact-date">{compactDueDate(getValue())}</span>
    </time> },
  { id: 'actions', header: 'Actions', cell: ({ row, table }) => (
    <div className="row-actions">
      <button aria-label={'Edit ' + row.original.title} onClick={() => table.options.meta.edit(row.original)}><Pencil size={16} /><span className="mobile-action-label">Edit</span></button>
      <button aria-label={'Delete ' + row.original.title} onClick={() => table.options.meta.remove(row.original._id)}><Trash2 size={16} /><span className="mobile-action-label">Delete</span></button>
    </div>
  ) },
];
