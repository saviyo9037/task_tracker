import { useEffect, useRef } from 'react';
import { Check, ChevronDown } from 'lucide-react';

const FILTER_MENU_NAME = 'task-filter-controls';

function FilterOption({ option, selected, onSelect, closeOnSelect = false }) {
  return (
    <button
      type="button"
      className="filter-option"
      aria-pressed={selected}
      onClick={(event) => {
        onSelect(option.value);
        if (closeOnSelect && event.currentTarget.closest('details')) {
          event.currentTarget.closest('details').removeAttribute('open');
        }
      }}
    >
      <span>{option.label}</span>
      {selected && <Check size={16} aria-hidden="true" />}
    </button>
  );
}

export default function FilterControl({
  label,
  value,
  options,
  onChange,
  variant = 'dropdown',
  className = '',
}) {
  const dropdownRef = useRef(null);
  const selected = options.find((option) => option.value === value);
  const selectOption = (nextValue) => onChange(nextValue);

  useEffect(() => {
    if (variant !== 'dropdown') return undefined;

    const closeWhenOutside = (event) => {
      if (
        dropdownRef.current?.open &&
        !dropdownRef.current.contains(event.target)
      ) {
        dropdownRef.current.removeAttribute('open');
      }
    };
    const closeWhenScrolling = () => {
      dropdownRef.current?.removeAttribute('open');
    };

    document.addEventListener('pointerdown', closeWhenOutside);
    document.addEventListener('scroll', closeWhenScrolling, true);
    return () => {
      document.removeEventListener('pointerdown', closeWhenOutside);
      document.removeEventListener('scroll', closeWhenScrolling, true);
    };
  }, [variant]);

  if (variant === 'chips') {
    return (
      <section className="mobile-filter-section">
        <h3>{label}</h3>
        <div
          className={`filter-options mobile-filter-options ${className}`}
          role="group"
          aria-label={`Filter by ${label.toLowerCase()}`}
        >
          {options.map((option) => (
            <FilterOption
              key={option.value || 'all'}
              option={option}
              selected={value === option.value}
              onSelect={selectOption}
            />
          ))}
        </div>
      </section>
    );
  }

  return (
    <details
      ref={dropdownRef}
      className={`filter-dropdown ${className}`}
      name={FILTER_MENU_NAME}
    >
      <summary aria-label={`${label}: ${selected?.label || options[0].label}`}>
        <span>{selected?.label || options[0].label}</span>
        <ChevronDown size={16} aria-hidden="true" />
      </summary>
      <div
        className="filter-options filter-dropdown-menu"
        role="group"
        aria-label={`Filter by ${label.toLowerCase()}`}
      >
        {options.map((option) => (
          <FilterOption
            key={option.value || 'all'}
            option={option}
            selected={value === option.value}
            onSelect={selectOption}
            closeOnSelect
          />
        ))}
      </div>
    </details>
  );
}
