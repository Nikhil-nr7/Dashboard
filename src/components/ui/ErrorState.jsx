import { AlertTriangle, RefreshCw } from 'lucide-react';

export default function ErrorState({ message = 'Something went wrong', onRetry }) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '64px 24px',
      textAlign: 'center',
    }}>
      <div style={{
        width: 56,
        height: 56,
        borderRadius: 'var(--radius-lg)',
        background: 'var(--accent-rose-muted)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
        color: 'var(--accent-rose)',
      }}>
        <AlertTriangle size={24} />
      </div>
      <h3 style={{ fontSize: 'var(--font-md)', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>
        Error Loading Data
      </h3>
      <p style={{ fontSize: 'var(--font-sm)', color: 'var(--text-muted)', marginBottom: 16 }}>{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '8px 16px',
            borderRadius: 'var(--radius-md)',
            background: 'var(--accent-primary-muted)',
            color: 'var(--accent-primary)',
            fontWeight: 500,
            fontSize: 'var(--font-sm)',
            border: '1px solid rgba(99, 102, 241, 0.2)',
            cursor: 'pointer',
            transition: 'all var(--transition-fast)',
          }}
        >
          <RefreshCw size={14} /> Retry
        </button>
      )}
    </div>
  );
}
