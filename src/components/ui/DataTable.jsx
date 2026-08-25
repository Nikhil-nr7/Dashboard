import { ChevronLeft, ChevronRight } from 'lucide-react';
import './DataTable.css';

export default function DataTable({ columns, data, page, totalCount, pageSize = 20, onPageChange, emptyMessage = 'No data found' }) {
  const totalPages = Math.ceil((totalCount || 0) / pageSize);

  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;
    let start = Math.max(0, page - Math.floor(maxVisible / 2));
    let end = Math.min(totalPages, start + maxVisible);
    if (end - start < maxVisible) start = Math.max(0, end - maxVisible);
    for (let i = start; i < end; i++) pages.push(i);
    return pages;
  };

  if (!data || data.length === 0) {
    return (
      <div style={{ padding: '48px 24px', textAlign: 'center', color: 'var(--text-muted)' }}>
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <>
      {/* Desktop Table */}
      <div className="data-table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              {columns.map(col => (
                <th key={col.key}>{col.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => (
              <tr key={row.id || row.order_no || row.user_id || row.prod_id || row.destination_id || i}>
                {columns.map(col => (
                  <td key={col.key}>
                    {col.render ? col.render(row[col.key], row) : row[col.key] ?? '—'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="mobile-cards">
        {data.map((row, i) => (
          <div className="mobile-card" key={row.id || row.order_no || row.user_id || row.prod_id || row.destination_id || i}>
            {columns.map(col => (
              <div className="mobile-card-row" key={col.key}>
                <span className="mobile-card-label">{col.label}</span>
                <span className="mobile-card-value">
                  {col.render ? col.render(row[col.key], row) : row[col.key] ?? '—'}
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Pagination */}
      {totalCount > pageSize && (
        <div className="table-pagination">
          <span className="table-pagination-info">
            Showing {page * pageSize + 1}–{Math.min((page + 1) * pageSize, totalCount)} of {totalCount}
          </span>
          <div className="table-pagination-controls">
            <button
              className="table-pagination-btn"
              disabled={page === 0}
              onClick={() => onPageChange(page - 1)}
            >
              <ChevronLeft size={14} />
            </button>
            {getPageNumbers().map(p => (
              <button
                key={p}
                className={`table-pagination-btn ${p === page ? 'active' : ''}`}
                onClick={() => onPageChange(p)}
              >
                {p + 1}
              </button>
            ))}
            <button
              className="table-pagination-btn"
              disabled={page >= totalPages - 1}
              onClick={() => onPageChange(page + 1)}
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
