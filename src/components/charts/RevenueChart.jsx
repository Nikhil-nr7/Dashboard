import { useState, useMemo } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar
} from 'recharts';
import { format, parseISO, subDays, subMonths, subYears, isAfter } from 'date-fns';
import '../ui/ChartCard.css';

const TIME_FILTERS = [
  { label: '7D', value: '7d' },
  { label: '30D', value: '30d' },
  { label: '90D', value: '90d' },
  { label: '1Y', value: '1y' },
  { label: 'All', value: 'all' },
];

const METRIC_OPTIONS = [
  { label: 'Revenue', value: 'revenue' },
  { label: 'Orders', value: 'orders' },
  { label: 'Avg Order Value', value: 'aov' },
];

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="custom-tooltip">
      <div className="tooltip-label">{label}</div>
      {payload.map((entry, i) => (
        <div className="tooltip-row" key={i}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span className="tooltip-dot" style={{ background: entry.color }} />
            <span className="tooltip-name">{entry.name}</span>
          </span>
          <span className="tooltip-value">
            {entry.name === 'Orders' ? entry.value : `$${Number(entry.value).toFixed(2)}`}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function RevenueChart({ orders = [] }) {
  const [timeFilter, setTimeFilter] = useState('all');
  const [metric, setMetric] = useState('revenue');

  const chartData = useMemo(() => {
    if (!orders.length) return [];

    let cutoff = null;
    const now = new Date();
    if (timeFilter === '7d') cutoff = subDays(now, 7);
    else if (timeFilter === '30d') cutoff = subDays(now, 30);
    else if (timeFilter === '90d') cutoff = subDays(now, 90);
    else if (timeFilter === '1y') cutoff = subYears(now, 1);

    const filtered = orders.filter(o => {
      if (!o.order_date_time) return false;
      if (!cutoff) return true;
      try {
        return isAfter(parseISO(o.order_date_time), cutoff);
      } catch { return false; }
    });

    // Group by date
    const grouped = {};
    filtered.forEach(o => {
      try {
        const date = format(parseISO(o.order_date_time), 'yyyy-MM-dd');
        if (!grouped[date]) {
          grouped[date] = { date, revenue: 0, orders: 0 };
        }
        grouped[date].revenue += Number(o.amount) || 0;
        grouped[date].orders += 1;
      } catch { /* skip invalid dates */ }
    });

    return Object.values(grouped)
      .sort((a, b) => a.date.localeCompare(b.date))
      .map(d => ({
        ...d,
        aov: d.orders > 0 ? d.revenue / d.orders : 0,
        label: format(parseISO(d.date), 'MMM dd'),
      }));
  }, [orders, timeFilter]);

  const accentColor = metric === 'revenue' ? '#6366f1' : metric === 'orders' ? '#2dd4bf' : '#f59e0b';
  const gradientId = `gradient-${metric}`;

  return (
    <div className="chart-card">
      <div className="chart-card-header">
        <h3 className="chart-card-title">Revenue Intelligence</h3>
        <div className="chart-card-controls">
          <div className="filter-pill-group">
            {METRIC_OPTIONS.map(opt => (
              <button
                key={opt.value}
                className={`filter-pill ${metric === opt.value ? 'active' : ''}`}
                onClick={() => setMetric(opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <div className="filter-pill-group">
            {TIME_FILTERS.map(opt => (
              <button
                key={opt.value}
                className={`filter-pill ${timeFilter === opt.value ? 'active' : ''}`}
                onClick={() => setTimeFilter(opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {chartData.length === 0 ? (
        <div style={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
          No data for the selected period
        </div>
      ) : metric === 'orders' ? (
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="orders" name="Orders" fill={accentColor} radius={[4, 4, 0, 0]} maxBarSize={40} />
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={accentColor} stopOpacity={0.3} />
                <stop offset="100%" stopColor={accentColor} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey={metric}
              name={metric === 'revenue' ? 'Revenue' : 'Avg Order Value'}
              stroke={accentColor}
              strokeWidth={2}
              fill={`url(#${gradientId})`}
              dot={false}
              activeDot={{ r: 5, fill: accentColor }}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
