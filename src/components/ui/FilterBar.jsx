import { Search, X, RotateCcw } from 'lucide-react';
import './FilterBar.css';

export default function FilterBar({
  search,
  onSearchChange,
  searchPlaceholder = 'Search...',
  filters = [], // [{ key, label, value, options, onChange, icon: Icon }]
  onReset,
  activeCount = 0,
}) {
  return (
    <div className="filter-bar">
      {/* Search Input */}
      {onSearchChange !== undefined && (
        <div className="filter-input" style={{ flex: '1 1 240px' }}>
          <Search size={16} className="filter-icon" />
          <input
            type="text"
            placeholder={searchPlaceholder}
            value={search || ''}
            onChange={(e) => onSearchChange(e.target.value)}
          />
          {search && (
            <button
              onClick={() => onSearchChange('')}
              style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center' }}
            >
              <X size={14} />
            </button>
          )}
        </div>
      )}

      {/* Select & Custom Filters */}
      {filters.map((f) => (
        <div key={f.key} className="filter-input">
          {f.icon && <f.icon size={16} className="filter-icon" />}
          <select value={f.value || ''} onChange={(e) => f.onChange(e.target.value)}>
            <option value="">{f.label}</option>
            {f.options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      ))}

      {/* Reset Filters */}
      {onReset && (activeCount > 0 || search) && (
        <button
          className="filter-pill"
          onClick={onReset}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '8px 14px',
            background: 'var(--accent-rose-muted)',
            color: 'var(--accent-rose)',
            borderRadius: 'var(--radius-md)',
            fontWeight: 500,
          }}
        >
          <RotateCcw size={14} /> Clear ({activeCount + (search ? 1 : 0)})
        </button>
      )}
    </div>
  );
}
