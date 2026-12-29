import './skeleton.css';

export function Skeleton({ className = '' }) {
  return <span aria-hidden="true" className={'skeleton ' + className} />;
}

export function PendingLabel({ busy, children }) {
  return busy ? <span role="status" className="pending-label"><Skeleton />{children}</span> : children;
}

export function SessionSkeleton() {
  return (
    <main className="auth-shell">
      <div className="auth-card session-preview" role="status" aria-label="Loading session">
        <Skeleton className="mark" />
        <Skeleton className="heading" />
        <Skeleton /><Skeleton /><Skeleton />
      </div>
    </main>
  );
}
