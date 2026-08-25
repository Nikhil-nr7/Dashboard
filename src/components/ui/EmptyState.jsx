import { AlertCircle } from 'lucide-react';

export default function EmptyState({ icon: Icon = AlertCircle, title = 'No data', description = 'There are no records to display.' }) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '64px 24px',
      textAlign: 'center',
      color: 'var(--text-muted)',
    }}>
      <div style={{
        width: 56,
        height: 56,
        borderRadius: 'var(--radius-lg)',
        background: 'var(--bg-elevated)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
      }}>
        <Icon size={24} />
      </div>
      <h3 style={{ fontSize: 'var(--font-md)', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>{title}</h3>
      <p style={{ fontSize: 'var(--font-sm)' }}>{description}</p>
    </div>
  );
}
