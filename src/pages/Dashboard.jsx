import { useMemo } from 'react';
import {
  DollarSign, ShoppingCart, Users, Globe, Package, Percent
} from 'lucide-react';
import useDashboard from '../hooks/useDashboard';
import KpiCard from '../components/ui/KpiCard';
import Skeleton from '../components/ui/Skeleton';
import ErrorState from '../components/ui/ErrorState';
import DataTable from '../components/ui/DataTable';
import RevenueChart from '../components/charts/RevenueChart';
import ProductChart from '../components/charts/ProductChart';
import { format, parseISO } from 'date-fns';
import './Dashboard.css';

export default function Dashboard() {
  const { orders, users, products, destinations, kpis, userMap, productMap, loading, error, reload } = useDashboard();

  // Recent orders for table (last 20)
  const recentOrders = useMemo(() => orders.slice(0, 20), [orders]);

  const orderColumns = [
    { key: 'order_no', label: 'Order #', render: v => <span style={{ fontWeight: 600, color: 'var(--accent-primary)' }}>#{v}</span> },
    {
      key: 'user_id', label: 'Customer',
      render: (v) => {
        const u = userMap[v];
        return u?.name || v || '—';
      }
    },
    {
      key: 'product_id', label: 'Product',
      render: (v) => {
        const p = productMap[v];
        return p?.productName || v || '—';
      }
    },
    { key: 'amount', label: 'Amount', render: v => <span style={{ fontWeight: 600 }}>${Number(v || 0).toFixed(2)}</span> },
    {
      key: 'discount_amount', label: 'Discount',
      render: v => {
        const val = Number(v || 0);
        if (val > 0) return <span className="badge badge-amber">${val.toFixed(2)}</span>;
        return <span style={{ color: 'var(--text-muted)' }}>—</span>;
      }
    },
    {
      key: 'order_date_time', label: 'Date',
      render: v => {
        try { return format(parseISO(v), 'MMM dd, yyyy'); }
        catch { return v || '—'; }
      }
    },
    {
      key: '_status', label: 'Status',
      render: (_, row) => {
        const hasDiscount = Number(row.discount_amount || 0) > 0;
        return hasDiscount
          ? <span className="badge badge-amber">Discounted</span>
          : <span className="badge badge-emerald">Full Price</span>;
      }
    }
  ];

  // Top destinations (active, first 8)
  const topDestinations = useMemo(() =>
    destinations.filter(d => d.is_active).slice(0, 8),
    [destinations]
  );

  if (error) return <div className="page-content"><ErrorState message={error} onRetry={reload} /></div>;

  return (
    <div className="page-content">
      {/* Header */}
      <div className="dashboard-header">
        <h1>Business Overview</h1>
        <p>Monitor orders, users, products and global destinations in real time.</p>
      </div>

      {/* KPI Cards */}
      {loading ? (
        <div className="grid-kpi"><Skeleton type="kpi" count={6} /></div>
      ) : (
        <div className="grid-kpi">
          <KpiCard
            label="Total Revenue"
            value={kpis.totalRevenue}
            formattedValue={v => `$${Number(v).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
            sub={<span>This month: <strong>${kpis.revenueThisMonth.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></span>}
            icon={DollarSign}
            accentColor="var(--accent-emerald)"
            accentBg="var(--accent-emerald-muted)"
          />
          <KpiCard
            label="Total Orders"
            value={kpis.totalOrders}
            sub={<span>{kpis.ordersThisMonth} orders this month</span>}
            icon={ShoppingCart}
            accentColor="var(--accent-primary)"
            accentBg="var(--accent-primary-muted)"
          />
          <KpiCard
            label="Total Users"
            value={kpis.totalUsers}
            sub={<span>{kpis.newUsersThisMonth} new this month</span>}
            icon={Users}
            accentColor="var(--accent-teal)"
            accentBg="var(--accent-teal-muted)"
          />
          <KpiCard
            label="Active Destinations"
            value={kpis.activeDestinations}
            sub={<span>{kpis.totalDestinations} total destinations</span>}
            icon={Globe}
            accentColor="var(--accent-sky)"
            accentBg="var(--accent-sky-muted)"
          />
          <KpiCard
            label="Total Products"
            value={kpis.totalProducts}
            sub={<span>Avg price: ${kpis.avgProductPrice.toFixed(2)}</span>}
            icon={Package}
            accentColor="var(--accent-amber)"
            accentBg="var(--accent-amber-muted)"
          />
          <KpiCard
            label="Total Discounts"
            value={kpis.totalDiscounts}
            formattedValue={v => `$${Number(v).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
            sub={<span>Discount rate: {kpis.discountRate.toFixed(1)}%</span>}
            icon={Percent}
            accentColor="var(--accent-rose)"
            accentBg="var(--accent-rose-muted)"
          />
        </div>
      )}

      {/* Revenue Chart */}
      {!loading && <RevenueChart orders={orders} />}

      {/* Product Performance + Destinations */}
      {!loading && (
        <div className="grid-2" style={{ marginTop: 'var(--space-8)' }}>
          <ProductChart orders={orders} products={products} />

          <div>
            <div className="coverage-banner">
              <div className="coverage-stat">
                <div className="coverage-stat-value" style={{ color: 'var(--accent-primary)' }}>{kpis.activeDestinations}</div>
                <div className="coverage-stat-label">Active Destinations</div>
              </div>
              <div className="coverage-stat">
                <div className="coverage-stat-value" style={{ color: 'var(--accent-teal)' }}>{kpis.totalDestinations}</div>
                <div className="coverage-stat-label">Total Coverage</div>
              </div>
              <div className="coverage-stat">
                <div className="coverage-stat-value" style={{ color: 'var(--accent-amber)' }}>{kpis.totalProducts}</div>
                <div className="coverage-stat-label">Available Products</div>
              </div>
            </div>

            <div className="destinations-summary">
              {topDestinations.map(d => (
                <div className="dest-mini-card" key={d.destination_id}>
                  {d.flag_path ? (
                    <img src={d.flag_path} alt={d.destination_name} className="dest-mini-flag" onError={e => { e.target.style.display = 'none'; }} />
                  ) : (
                    <div className="dest-mini-flag" style={{ background: 'var(--accent-primary-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Globe size={14} style={{ color: 'var(--accent-primary)' }} />
                    </div>
                  )}
                  <div>
                    <div className="dest-mini-name">{d.destination_name}</div>
                    <div className="dest-mini-type">{d.destination_type}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Recent Orders */}
      {!loading && (
        <div style={{ marginTop: 'var(--space-8)' }}>
          <div className="recent-orders-card">
            <div className="recent-orders-header">
              <h3 className="card-title">Recent Orders</h3>
              <span className="badge badge-indigo">{kpis.totalOrders} total</span>
            </div>
            <DataTable
              columns={orderColumns}
              data={recentOrders}
              page={0}
              totalCount={recentOrders.length}
              pageSize={20}
              onPageChange={() => {}}
            />
          </div>
        </div>
      )}
    </div>
  );
}
