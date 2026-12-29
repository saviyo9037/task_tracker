import { useEffect, useRef } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import FilterControl from '../../components/filters/FilterControl.jsx';
import { Input } from '../../components/ui/index.js';

const filters = [
  {
    key: 'status',
    label: 'Status',
    options: [
      { value: '', label: 'All statuses' },
      { value: 'Pending', label: 'Pending' },
      { value: 'In Progress', label: 'In Progress' },
      { value: 'Completed', label: 'Completed' },
    ],
  },
  {
    key: 'priority',
    label: 'Priority',
    options: [
      { value: '', label: 'All priorities' },
      { value: 'Low', label: 'Low' },
      { value: 'Medium', label: 'Medium' },
      { value: 'High', label: 'High' },
    ],
  },
  {
    key: 'sort',
    label: 'Sort',
    options: [
      { value: 'dueDateAsc', label: 'Due date ↑' },
      { value: 'dueDateDesc', label: 'Due date ↓' },
      { value: 'createdDesc', label: 'Recently created' },
    ],
  },
];

export default function TaskToolbar({ filters: values, updateFilter }) {
  const mobileFiltersRef = useRef(null);
  const activeFilters =
    Number(Boolean(values.status)) + Number(Boolean(values.priority));

  useEffect(() => {
    const closeWhenOutside = (event) => {
      if (
        mobileFiltersRef.current?.open &&
        !mobileFiltersRef.current.contains(event.target)
      ) {
        mobileFiltersRef.current.removeAttribute('open');
      }
    };
    const closeWhenScrolling = () => {
      mobileFiltersRef.current?.removeAttribute('open');
    };

    document.addEventListener('pointerdown', closeWhenOutside);
    document.addEventListener('scroll', closeWhenScrolling, true);
    return () => {
      document.removeEventListener('pointerdown', closeWhenOutside);
      document.removeEventListener('scroll', closeWhenScrolling, true);
    };
  }, []);

  return (
    <div className="task-toolbar">
      <label className="search-box">
        <Search size={18} aria-hidden="true" />
        <Input
          aria-label="Search tasks"
          maxLength={100}
          placeholder="Search tasks"
          value={values.search}
          onChange={(event) => updateFilter('search', event.target.value)}
        />
      </label>

      <div className="desktop-filters">
        {filters.map(({ key, ...filter }) => (
          <FilterControl
            key={key}
            {...filter}
            value={values[key]}
            onChange={(value) => updateFilter(key, value)}
          />
        ))}
      </div>

      <details
        ref={mobileFiltersRef}
        className="mobile-filters"
        name="task-filter-controls"
      >
        <summary>
          <SlidersHorizontal size={16} aria-hidden="true" />
          <span>Filters</span>
          {activeFilters > 0 && (
            <span className="filter-count">{activeFilters}</span>
          )}
        </summary>
        <div className="mobile-filter-menu">
          {filters.slice(0, 2).map(({ key, ...filter }) => (
            <FilterControl
              key={key}
              {...filter}
              value={values[key]}
              onChange={(value) => updateFilter(key, value)}
              variant="chips"
            />
          ))}
        </div>
      </details>

      <div className="mobile-sort">
        <FilterControl
          {...filters[2]}
          value={values.sort}
          onChange={(value) => updateFilter('sort', value)}
        />
      </div>
    </div>
  );
}
