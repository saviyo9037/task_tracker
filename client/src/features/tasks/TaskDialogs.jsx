import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { taskSchema, TASK_PRIORITIES, TASK_STATUSES } from '../../../../shared/validation.js';
import { PendingLabel } from '../../components/ui/Skeleton.jsx';

function TaskForm({ form, close, saveMutation }) {
  const { title, description, status, priority, dueDate } = form;
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(taskSchema),
    defaultValues: { title, description, status, priority, dueDate },
  });
  const field = name => ({ ...register(name), 'aria-invalid': Boolean(errors[name]) });
  const feedback = name => errors[name] && <span role="alert" className="field-error">{errors[name].message}</span>;
  const busy = saveMutation.isPending;
  function submit(task) {
    saveMutation.mutate(form.id ? { id: form.id, task } : task);
  }

  return (
    <div className="modal-backdrop">
      <form className="modal" onSubmit={handleSubmit(submit)} noValidate
        onChange={() => { if (saveMutation.isError) saveMutation.reset(); }}>
        <div className="modal-heading">
          <h2>{form.id ? 'Edit task' : 'Add task'}</h2>
          <button type="button" disabled={busy} aria-label="Close" className="close-button" onClick={close}>×</button>
        </div>
        <label>Title<input {...field('title')} required />{feedback('title')}</label>
        <label>Description<textarea {...field('description')} />{feedback('description')}</label>
        <div className="form-grid">
          <label>Status<select {...field('status')}>
            {TASK_STATUSES.map(value => <option key={value}>{value}</option>)}
          </select>{feedback('status')}</label>
          <label>Priority<select {...field('priority')}>
            {TASK_PRIORITIES.map(value => <option key={value}>{value}</option>)}
          </select>{feedback('priority')}</label>
        </div>
        <label>Due date<input {...field('dueDate')} type="date" required />{feedback('dueDate')}</label>
        {saveMutation.isError && <p className="server-error" role="alert">
          {saveMutation.error.response?.data?.error?.message || 'Unable to save task. Please try again.'}
        </p>}
        <div className="modal-actions">
          <button type="button" className="button secondary" disabled={busy} onClick={close}>Cancel</button>
          <button className="button primary" disabled={busy}>{busy ? <PendingLabel busy>Saving…</PendingLabel> : 'Save task'}</button>
        </div>
      </form>
    </div>
  );
}

export default function TaskDialogs({ form, deleteId, setForm, setDeleteId, saveMutation, deleteMutation }) {
  if (form) return <TaskForm form={form} saveMutation={saveMutation} close={() => {
    saveMutation.reset();
    setForm(null);
  }} />;
  if (!deleteId) return null;
  return (
    <div className="modal-backdrop">
      <section className="modal confirm-modal" role="alertdialog" aria-modal="true" aria-labelledby="delete-title">
        <h2 id="delete-title">Delete task?</h2>
        <p className="muted">This action cannot be undone.</p>
        {deleteMutation.isError && <p role="alert" className="server-error">Unable to delete task. Please try again.</p>}
        <div className="modal-actions">
          <button className="button secondary" disabled={deleteMutation.isPending}
            onClick={() => { deleteMutation.reset(); setDeleteId(null); }}>Cancel</button>
          <button className="button danger" disabled={deleteMutation.isPending}
            onClick={() => deleteMutation.mutate(deleteId)}>
            {deleteMutation.isPending ? <PendingLabel busy>Deleting…</PendingLabel> : 'Delete'}
          </button>
        </div>
      </section>
    </div>
  );
}
