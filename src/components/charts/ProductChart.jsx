import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const COLORS = ['#6366f1', '#818cf8', '#a5b4fc', '#7577f5', '#4f46e5', '#6d70f0', '#5b5ef2', '#9597f7', '#b0b2fc', '#c4c6fd'];

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  return (
    <div className="custom-tooltip">
      <div className="tooltip-label" style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 8 }}>
        {d?.name}
      </div>
      <div className="tooltip-row">
        <span className="tooltip-name">Orders</span>
        <span className="tooltip-value">{d?.orders}</span>
      </div>
      <div className="tooltip-row">
        <span className="tooltip-name">Revenue</span>
        <span className="tooltip-value">${Number(d?.revenue || 0).toFixed(2)}</span>
      </div>
      <div className="tooltip-row">
        <span className="tooltip-name">Avg Order</span>
        <span className="tooltip-value">${Number(d?.aov || 0).toFixed(2)}</span>
      </div>
    </div>
  );
}

export default function ProductChart({ orders = [], products = [] }) {
  const data = useMemo(() => {
    if (!orders.length || !products.length) return [];

    // Build product lookup
    const prodMap = {};
    products.forEach(p => {
      prodMap[p.prod_id] = p.productName || p.prod_id;
    });

    // Aggregate orders by product
    const productAgg = {};
    orders.forEach(o => {
      const pid = o.product_id;
      if (!productAgg[pid]) {
        productAgg[pid] = {
          id: pid,
          name: prodMap[pid] || pid,
          orders: 0,
          revenue: 0,
        };
      }
      productAgg[pid].orders += 1;
      productAgg[pid].revenue += Number(o.amount) || 0;
    });

    return Object.values(productAgg)
      .map(p => ({ ...p, aov: p.orders > 0 ? p.revenue / p.orders : 0 }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10)
      .map(p => ({
        ...p,
        name: p.name?.length > 20 ? p.name.substring(0, 20) + '…' : p.name,
        fullName: p.name,
      }));
  }, [orders, products]);

  if (!data.length) {
    return (
      <div className="chart-card">
        <div className="chart-card-header">
          <h3 className="chart-card-title">Top Products</h3>
        </div>
        <div style={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
          No product data available
        </div>
      </div>
    );
  }

  return (
    <div className="chart-card">
      <div className="chart-card-header">
        <h3 className="chart-card-title">Top Products by Revenue</h3>
        <span className="badge badge-indigo">{data.length} products</span>
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} layout="vertical" margin={{ left: 20, right: 20 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal={false} />
          <XAxis type="number" tick={{ fontSize: 11 }} />
          <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} width={120} />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="revenue" name="Revenue" radius={[0, 4, 4, 0]} maxBarSize={28}>
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
