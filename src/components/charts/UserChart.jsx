import { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const COLORS = ['#6366f1', '#2dd4bf', '#f59e0b', '#f43f5e', '#38bdf8', '#10b981', '#a78bfa', '#fb923c'];

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0];
  return (
    <div className="custom-tooltip">
      <div className="tooltip-row">
        <span className="tooltip-name">{d.name}</span>
        <span className="tooltip-value">{d.value}</span>
      </div>
    </div>
  );
}

export default function UserChart({ users = [] }) {
  const roleData = useMemo(() => {
    if (!users.length) return [];
    const roleCounts = {};
    users.forEach(u => {
      const role = u.user_role || 'Unknown';
      roleCounts[role] = (roleCounts[role] || 0) + 1;
    });
    return Object.entries(roleCounts).map(([name, value]) => ({ name, value }));
  }, [users]);

  if (!roleData.length) {
    return (
      <div className="chart-card">
        <div className="chart-card-header">
          <h3 className="chart-card-title">Users by Role</h3>
        </div>
        <div style={{ height: 250, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
          No user data
        </div>
      </div>
    );
  }

  return (
    <div className="chart-card">
      <div className="chart-card-header">
        <h3 className="chart-card-title">Users by Role</h3>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 24, flexWrap: 'wrap' }}>
        <ResponsiveContainer width="100%" height={250} style={{ flex: '1 1 200px' }}>
          <PieChart>
            <Pie
              data={roleData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={95}
              paddingAngle={3}
              dataKey="value"
              stroke="none"
            >
              {roleData.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: '0 0 auto' }}>
          {roleData.map((item, i) => (
            <div key={item.name} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 'var(--font-sm)' }}>
              <span style={{
                width: 10, height: 10, borderRadius: '50%',
                background: COLORS[i % COLORS.length], flexShrink: 0,
              }} />
              <span style={{ color: 'var(--text-secondary)' }}>{item.name}</span>
              <span style={{ color: 'var(--text-muted)', marginLeft: 'auto', fontWeight: 600 }}>{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
