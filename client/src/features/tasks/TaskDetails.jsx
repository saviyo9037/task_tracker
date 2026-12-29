import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Pencil, Trash2 } from 'lucide-react';
import {
  DueDateDisplay,
  PriorityBadge,
  StatusBadge,
} from '../../components/tasks/TaskMetadata.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import TaskDialogs from './TaskDialogs.jsx';
import { fetchTask, updateTask, deleteTask } from './taskApi.js';
import './details.css';

function TaskInfo({ task, edit, remove }) {
  return (
    <article className="panel">
      <h1>{task.title}</h1>
      <dl>
        <div>
          <dt>Status</dt>
          <dd>
            <StatusBadge status={task.status} />
          </dd>
        </div>
        <div>
          <dt>Priority</dt>
          <dd>
            <PriorityBadge priority={task.priority} />
          </dd>
        </div>
        <div>
          <dt>Due date</dt>
          <dd>
            <DueDateDisplay dueDate={task.dueDate} icon />
          </dd>
        </div>
      </dl>
      <div>
        <h2>Description</h2>
        <p>{task.description || 'No description'}</p>
      </div>
      <footer>
        <button className="button primary" onClick={edit}>
          <Pencil size={16} />
          Edit task
        </button>
        <button className="button secondary" onClick={remove}>
          <Trash2 size={16} />
          Delete
        </button>
      </footer>
    </article>
  );
}

export function TaskPreview({ task, close, edit, remove }) {
  const dialog = useRef(null);
  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      className="task-details task-preview"
      aria-label="Task details"
      onCancel={close}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div className="preview-body">
        <header>
          <strong>Task details</strong>
          <button
            className="close-button"
            aria-label="Close task details"
            onClick={close}
          >
            <X size={20} />
          </button>
        </header>
        <TaskInfo task={task} edit={edit} remove={remove} />
      </div>
    </dialog>
  );
}

export default function TaskDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const cache = useQueryClient();
  const [form, setForm] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const query = useQuery({
    queryKey: ['task', id],
    queryFn: () => fetchTask(id),
    retry: false,
    gcTime: 0,
  });
  const task = query.data;
  const unavailable = [400, 404].includes(query.error?.response?.status);
  function refreshLists() {
    cache.invalidateQueries({ queryKey: ['tasks'] });
    cache.invalidateQueries({ queryKey: ['task-summary'] });
  }
  const saveMutation = useMutation({
    mutationFn: updateTask,
    onSuccess: (result) => {
      cache.setQueryData(['task', id], result.data);
      setForm(null);
      refreshLists();
    },
  });
  const deleteMutation = useMutation({
    mutationFn: deleteTask,
    onSuccess: () => {
      refreshLists();
      navigate('/dashboard', { replace: true });
    },
  });

  return (
    <main className="task-details">
      <Link to="/dashboard">
        <ArrowLeft size={17} /> My tasks
      </Link>
      {query.isPending ? (
        <section className="panel" role="status" aria-label="Loading task">
          <Skeleton />
          <Skeleton />
          <Skeleton />
        </section>
      ) : query.isError ? (
        <section className="panel" role="alert">
          <h1>{unavailable ? 'Task not found' : 'Could not load task'}</h1>
          {!unavailable && (
            <button
              className="button secondary"
              onClick={() => query.refetch()}
            >
              Retry
            </button>
          )}
        </section>
      ) : (
        <TaskInfo
          task={task}
          edit={() => setForm({ ...task, id })}
          remove={() => setDeleteId(id)}
        />
      )}
      <TaskDialogs
        {...{
          form,
          deleteId,
          setForm,
          setDeleteId,
          saveMutation,
          deleteMutation,
        }}
      />
    </main>
  );
}
