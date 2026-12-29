import { Search } from 'lucide-react';
import { Input } from '../../components/ui/index.js';

export default function TaskToolbar({ filters, updateFilter }) {
  return (
    <div className="task-toolbar">
      <label className="search-box">
        <Search size={18} aria-hidden="true" />
        <Input aria-label="Search tasks" maxLength={100} placeholder="Search tasks" value={filters.search} onChange={event => updateFilter('search', event.target.value)} />
      </label>
      <select aria-label="Filter status" value={filters.status} onChange={(event) => updateFilter('status', event.target.value)}>
      <option value="">All statuses</option>
      <option>Pending</option>
      <option>In Progress</option>
      <option>Completed</option>
    </select>
      <select aria-label="Filter priority" value={filters.priority} onChange={(event) => updateFilter('priority', event.target.value)}>
      <option value="">All priorities</option>
      <option>Low</option>
      <option>Medium</option>
      <option>High</option>
    </select>
      <select aria-label="Sort tasks" value={filters.sort} onChange={(event) => updateFilter('sort', event.target.value)}>
      <option value="dueDateAsc">Due date ↑</option>
      <option value="dueDateDesc">Due date ↓</option>
      <option value="createdDesc">Recently created</option>
    </select>
      </div>
  );
}
