import { Search, SlidersHorizontal } from 'lucide-react';
import { Input } from '../../components/ui/index.js';

function StatusSelect({ value, onChange }) {
  return (
    <select aria-label="Filter status" value={value} onChange={onChange}>
      <option value="">All statuses</option>
      <option>Pending</option>
      <option>In Progress</option>
      <option>Completed</option>
    </select>
  );
}

function PrioritySelect({ value, onChange }) {
  return (
    <select aria-label="Filter priority" value={value} onChange={onChange}>
      <option value="">All priorities</option>
      <option>Low</option>
      <option>Medium</option>
      <option>High</option>
    </select>
  );
}

function SortSelect({ value, onChange }) {
  return (
    <select aria-label="Sort tasks" value={value} onChange={onChange}>
      <option value="dueDateAsc">Due date ↑</option>
      <option value="dueDateDesc">Due date ↓</option>
      <option value="createdDesc">Recently created</option>
    </select>
  );
}

export default function TaskToolbar({ filters, updateFilter }) {
  const statusChange = (event) => updateFilter('status', event.target.value);
  const priorityChange = (event) =>
    updateFilter('priority', event.target.value);
  const sortChange = (event) => updateFilter('sort', event.target.value);
  const activeFilters =
    Number(Boolean(filters.status)) + Number(Boolean(filters.priority));

  return (
    <div className="task-toolbar">
      <label className="search-box">
        <Search size={18} aria-hidden="true" />
        <Input
          aria-label="Search tasks"
          maxLength={100}
          placeholder="Search tasks"
          value={filters.search}
          onChange={(event) => updateFilter('search', event.target.value)}
        />
      </label>

      <div className="desktop-filters">
        <StatusSelect value={filters.status} onChange={statusChange} />
        <PrioritySelect value={filters.priority} onChange={priorityChange} />
        <SortSelect value={filters.sort} onChange={sortChange} />
      </div>

      <details className="mobile-filters">
        <summary>
          <SlidersHorizontal size={16} aria-hidden="true" />
          <span>Filters</span>
          {activeFilters > 0 && (
            <span className="filter-count">{activeFilters}</span>
          )}
        </summary>
        <div className="mobile-filter-menu">
          <label>
            <span>Status</span>
            <StatusSelect value={filters.status} onChange={statusChange} />
          </label>
          <label>
            <span>Priority</span>
            <PrioritySelect
              value={filters.priority}
              onChange={priorityChange}
            />
          </label>
        </div>
      </details>

      <div className="mobile-sort">
        <SortSelect value={filters.sort} onChange={sortChange} />
      </div>
    </div>
  );
}
