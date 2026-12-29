import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateTask } from './taskApi.js';
import { ChevronDown, LoaderCircle, Pencil, Trash2 } from 'lucide-react';
import {
  DueDateDisplay,
  PriorityBadge,
  StatusBadge,
} from '../../components/tasks/TaskMetadata.jsx';

function TaskStatus({ task }) {
  const cache = useQueryClient();
  const mutation = useMutation({
    mutationFn: (status) => {
      const { title, description, priority, dueDate } = task;
      return updateTask({
        id: task._id,
        task: { title, description, priority, dueDate, status },
      });
    },
    onSuccess: () =>
      Promise.all([
        cache.invalidateQueries({ queryKey: ['tasks'] }),
        cache.invalidateQueries({ queryKey: ['task-summary'] }),
      ]),
  });
  const status = mutation.isPending ? mutation.variables : task.status;
  return (
    <div className="task-status">
      <label className="status-picker">
        <span aria-hidden="true">
          <StatusBadge status={status} />
          {mutation.isPending ? (
            <LoaderCircle size={14} />
          ) : (
            <ChevronDown size={14} />
          )}
        </span>
        <select
          aria-label={'Status of ' + task.title}
          value={status}
          disabled={mutation.isPending}
          onChange={(event) => mutation.mutate(event.target.value)}
        >
          <option>Pending</option>
          <option>In Progress</option>
          <option>Completed</option>
        </select>
      </label>
      {mutation.isError && (
        <small role="alert">Could not save status. Try again.</small>
      )}
    </div>
  );
}

export const columns = [
  {
    accessorKey: 'title',
    header: 'Task',
    cell: ({ row, table }) => (
      <>
        <h2>
          <button
            className="task-link"
            aria-haspopup="dialog"
            onClick={() => table.options.meta.preview(row.original)}
          >
            {row.original.title}
          </button>
        </h2>
        <p className="muted">{row.original.description}</p>
      </>
    ),
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => <TaskStatus task={row.original} />,
  },
  {
    accessorKey: 'priority',
    header: 'Priority',
    cell: ({ getValue }) => <PriorityBadge priority={getValue()} />,
  },
  {
    accessorKey: 'dueDate',
    header: 'Due date',
    cell: ({ getValue }) => (
      <DueDateDisplay dueDate={getValue()} compact icon />
    ),
  },
  {
    id: 'actions',
    header: 'Actions',
    cell: ({ row, table }) => (
      <div className="row-actions">
        <button
          aria-label={'Edit ' + row.original.title}
          onClick={() => table.options.meta.edit(row.original)}
        >
          <Pencil size={16} />
          <span className="mobile-action-label">Edit</span>
        </button>
        <button
          aria-label={'Delete ' + row.original.title}
          onClick={() => table.options.meta.remove(row.original._id)}
        >
          <Trash2 size={16} />
          <span className="mobile-action-label">Delete</span>
        </button>
      </div>
    ),
  },
];
