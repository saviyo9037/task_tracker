import { CalendarDays } from 'lucide-react';

export function StatusBadge({ status }) {
  return (
    <span className="badge" data-status={status}>
      {status}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  return (
    <span className="priority" data-level={priority}>
      {priority}
    </span>
  );
}

function compactDate(value) {
  const [year, month, day] = value.split('-').map(Number);
  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

export function DueDateDisplay({ dueDate, compact = false, icon = false }) {
  return (
    <time dateTime={dueDate} aria-label={`Due ${dueDate}`}>
      {icon && <CalendarDays size={15} aria-hidden="true" />}
      {compact ? (
        <>
          <span className="desktop-date">{dueDate}</span>
          <span className="compact-date">{compactDate(dueDate)}</span>
        </>
      ) : (
        dueDate
      )}
    </time>
  );
}
