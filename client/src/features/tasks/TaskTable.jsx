import { useEffect, useRef, useState } from 'react';
import { TaskPreview } from './TaskDetails.jsx';
import { DataTable } from 'taskflow-table';
import { columns } from './columns.jsx';
import './table.css';

export function TaskTable({ tasks, edit, remove, query, pageSize = 10 }) {
  const list = useRef(null);
  const [selected, preview] = useState(null);
  const [mobileViewport, setMobileViewport] = useState(
    () => window.matchMedia('(max-width: 767px)').matches,
  );
  const {
    hasNextPage,
    isFetching,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
  } = query;

  useEffect(() => {
    const media = window.matchMedia('(max-width: 767px)');
    const updateViewport = (event) => setMobileViewport(event.matches);
    media.addEventListener('change', updateViewport);
    return () => media.removeEventListener('change', updateViewport);
  }, []);

  useEffect(() => {
    if (!hasNextPage || isFetching || isFetchNextPageError) return;
    const viewport = list.current.querySelector(
      '[data-slot="table-container"]',
    );
    const lastRow = viewport.querySelector('tbody tr:last-child');
    if (!lastRow) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) fetchNextPage({ cancelRefetch: false });
      },
      {
        root: mobileViewport ? list.current.closest('.content') : viewport,
        rootMargin: '0px 0px 80px 0px',
      },
    );
    observer.observe(lastRow);
    return () => observer.disconnect();
  }, [
    hasNextPage,
    isFetching,
    isFetchNextPageError,
    fetchNextPage,
    tasks.length,
    mobileViewport,
  ]);

  return (
    <div
      ref={list}
      className="task-table"
      role="region"
      aria-label="Task list"
      tabIndex={0}
    >
      <DataTable
        label="My tasks"
        data={tasks}
        columns={columns}
        meta={{ edit, remove, preview }}
        loadingRows={isFetchingNextPage ? pageSize : 0}
      />
      {selected && (
        <TaskPreview
          task={selected}
          close={() => preview(null)}
          edit={() => {
            preview(null);
            edit(selected);
          }}
          remove={() => {
            preview(null);
            remove(selected._id);
          }}
        />
      )}
      {isFetchNextPageError && (
        <div className="more-tasks" role="alert">
          Could not load more tasks.
          <button className="text-button" onClick={() => fetchNextPage()}>
            Retry
          </button>
        </div>
      )}
    </div>
  );
}
