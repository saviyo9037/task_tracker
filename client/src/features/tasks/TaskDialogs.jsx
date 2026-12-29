import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  taskSchema,
  TASK_PRIORITIES,
  TASK_STATUSES,
} from '../../../../shared/validation.js';
import FormField from '../../components/forms/FormField.jsx';
import DialogShell from '../../components/dialogs/DialogShell.jsx';
import { PendingLabel } from '../../components/ui/Skeleton.jsx';

function TaskForm({ form, close, saveMutation }) {
  const { title, description, status, priority, dueDate } = form;
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(taskSchema),
    defaultValues: { title, description, status, priority, dueDate },
  });
  const field = (name) => ({
    ...register(name),
    'aria-invalid': Boolean(errors[name]),
  });
  const busy = saveMutation.isPending;

  function submit(task) {
    saveMutation.mutate(form.id ? { id: form.id, task } : task);
  }

  return (
    <DialogShell
      as="form"
      title={form.id ? 'Edit task' : 'Add task'}
      titleId="task-dialog-title"
      onClose={close}
      closeDisabled={busy}
      onSubmit={handleSubmit(submit)}
      noValidate
      onChange={() => {
        if (saveMutation.isError) saveMutation.reset();
      }}
    >
      <FormField label="Title" error={errors.title?.message}>
        <input {...field('title')} required />
      </FormField>
      <FormField label="Description" error={errors.description?.message}>
        <textarea {...field('description')} />
      </FormField>
      <div className="form-grid">
        <FormField label="Status" error={errors.status?.message}>
          <select {...field('status')}>
            {TASK_STATUSES.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
        </FormField>
        <FormField label="Priority" error={errors.priority?.message}>
          <select {...field('priority')}>
            {TASK_PRIORITIES.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
        </FormField>
      </div>
      <FormField label="Due date" error={errors.dueDate?.message}>
        <input {...field('dueDate')} type="date" required />
      </FormField>
      {saveMutation.isError && (
        <p className="server-error" role="alert">
          {saveMutation.error.response?.data?.error?.message ||
            'Unable to save task. Please try again.'}
        </p>
      )}
      <div className="modal-actions">
        <button
          type="button"
          className="button secondary"
          disabled={busy}
          onClick={close}
        >
          Cancel
        </button>
        <button className="button primary" disabled={busy}>
          {busy ? <PendingLabel busy>Saving…</PendingLabel> : 'Save task'}
        </button>
      </div>
    </DialogShell>
  );
}

export default function TaskDialogs({
  form,
  deleteId,
  setForm,
  setDeleteId,
  saveMutation,
  deleteMutation,
}) {
  if (form) {
    return (
      <TaskForm
        form={form}
        saveMutation={saveMutation}
        close={() => {
          saveMutation.reset();
          setForm(null);
        }}
      />
    );
  }
  if (!deleteId) return null;

  const closeDelete = () => {
    deleteMutation.reset();
    setDeleteId(null);
  };
  return (
    <DeleteConfirmation
      deleteId={deleteId}
      deleteMutation={deleteMutation}
      closeDelete={closeDelete}
    />
  );
}

function DeleteConfirmation({ deleteId, deleteMutation, closeDelete }) {
  const busy = deleteMutation.isPending;
  return (
    <DialogShell
      title="Delete task?"
      titleId="delete-title"
      role="alertdialog"
      className="confirm-modal"
      onClose={closeDelete}
      closeDisabled={busy}
    >
      <p className="muted">This action cannot be undone.</p>
      {deleteMutation.isError && (
        <p role="alert" className="server-error">
          Unable to delete task. Please try again.
        </p>
      )}
      <div className="modal-actions">
        <button
          className="button secondary"
          disabled={busy}
          onClick={closeDelete}
        >
          Cancel
        </button>
        <button
          className="button danger"
          disabled={busy}
          onClick={() => deleteMutation.mutate(deleteId)}
        >
          {busy ? <PendingLabel busy>Deleting…</PendingLabel> : 'Delete'}
        </button>
      </div>
    </DialogShell>
  );
}
