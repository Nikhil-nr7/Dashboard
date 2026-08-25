import { useMemo } from 'react';
import { BarChart3, TrendingUp, DollarSign, Users, Percent, ShieldCheck } from 'lucide-react';
import useDashboard from '../hooks/useDashboard';
import RevenueChart from '../components/charts/RevenueChart';
import ProductChart from '../components/charts/ProductChart';
import UserChart from '../components/charts/UserChart';
import KpiCard from '../components/ui/KpiCard';
import Skeleton from '../components/ui/Skeleton';
import ErrorState from '../components/ui/ErrorState';
import './Analytics.css';

export default function Analytics() {
  const { orders, users, products, kpis, loading, error, reload } = useDashboard();

  // Additional analytical calculations
  const analyticsData = useMemo(() => {
    if (!orders.length) return { arpu: 0, discountConversion: 0, topOrderValue: 0 };

    const totalRev = orders.reduce((sum, o) => sum + (Number(o.amount) || 0), 0);
    const arpu = users.length > 0 ? totalRev / users.length : 0;
    const discountedOrders = orders.filter(o => Number(o.discount_amount) > 0).length;
    const discountConversion = orders.length > 0 ? (discountedOrders / orders.length) * 100 : 0;
    const maxOrderAmount = Math.max(...orders.map(o => Number(o.amount) || 0));

    return {
      arpu,
      discountConversion,
      topOrderValue: maxOrderAmount,
    };
  }, [orders, users]);

  if (error) return <div className="page-content"><ErrorState message={error} onRetry={reload} /></div>;

  return (
    <div className="page-content animate-fade-in">
      <div className="page-header">
        <h1>Advanced Business Analytics</h1>
        <p>In-depth financial metrics, customer acquisition analytics, product distribution, and promo code usage.</p>
      </div>

      {loading ? (
        <Skeleton type="kpi" count={4} />
      ) : (
        <div className="grid-kpi" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 'var(--space-8)' }}>
          <KpiCard
            label="ARPU (Avg Rev / User)"
            value={analyticsData.arpu}
            formattedValue={(v) => `$${v.toFixed(2)}`}
            sub={<span>Calculated across {users.length} registered users</span>}
            icon={TrendingUp}
            accentColor="var(--accent-primary)"
            accentBg="var(--accent-primary-muted)"
          />
          <KpiCard
            label="Discount Usage Rate"
            value={analyticsData.discountConversion}
            formattedValue={(v) => `${v.toFixed(1)}%`}
            sub={<span>{kpis.totalDiscounts > 0 ? `$${kpis.totalDiscounts.toFixed(2)} saved` : 'No discounts applied'}</span>}
            icon={Percent}
            accentColor="var(--accent-rose)"
            accentBg="var(--accent-rose-muted)"
          />
          <KpiCard
            label="Peak Single Order Value"
            value={analyticsData.topOrderValue}
            formattedValue={(v) => `$${v.toFixed(2)}`}
            sub={<span>Highest individual transaction</span>}
            icon={DollarSign}
            accentColor="var(--accent-emerald)"
            accentBg="var(--accent-emerald-muted)"
          />
          <KpiCard
            label="Active Products Ratio"
            value={products.length}
            sub={<span>Avg plan price: ${kpis.avgProductPrice.toFixed(2)}</span>}
            icon={BarChart3}
            accentColor="var(--accent-amber)"
            accentBg="var(--accent-amber-muted)"
          />
        </div>
      )}

      {/* Primary Revenue Chart */}
      {!loading && (
        <div style={{ marginBottom: 'var(--space-8)' }}>
          <RevenueChart orders={orders} />
        </div>
      )}

      {/* Grid containing Product Chart & User Role Chart */}
      {!loading && (
        <div className="grid-2">
          <ProductChart orders={orders} products={products} />
          <UserChart users={users} />
        </div>
      )}
    </div>
  );
}
