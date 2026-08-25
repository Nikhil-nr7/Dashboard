import { useState, useEffect, useMemo, useCallback } from 'react';
import { ShoppingCart, DollarSign, Percent, Calendar, Package, User, Eye, X, Filter } from 'lucide-react';
import { fetchOrders, fetchAllUsers, fetchAllProducts } from '../lib/queries';
import DataTable from '../components/ui/DataTable';
import FilterBar from '../components/ui/FilterBar';
import KpiCard from '../components/ui/KpiCard';
import Skeleton from '../components/ui/Skeleton';
import ErrorState from '../components/ui/ErrorState';
import { format, parseISO } from 'date-fns';
import './Orders.css';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);

  // Lookup data for join
  const [usersMap, setUsersMap] = useState({});
  const [productsList, setProductsList] = useState([]);
  const [productsMap, setProductsMap] = useState({});

  // Filters
  const [search, setSearch] = useState('');
  const [selectedProduct, setSelectedProduct] = useState('');
  const [minAmount, setMinAmount] = useState('');
  const [maxAmount, setMaxAmount] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Load lookup maps
  useEffect(() => {
    async function loadLookups() {
      try {
        const [u, p] = await Promise.all([fetchAllUsers(), fetchAllProducts()]);
        const uMap = {};
        u.forEach(user => { uMap[user.user_id] = user; });
        setUsersMap(uMap);

        setProductsList(p);
        const pMap = {};
        p.forEach(prod => { pMap[prod.prod_id] = prod; });
        setProductsMap(pMap);
      } catch (err) {
        console.error('Failed to load lookup data', err);
      }
    }
    loadLookups();
  }, []);

  // Fetch paginated orders
  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetchOrders({
        page,
        pageSize: 20,
        search,
        productId: selectedProduct,
        minAmount,
        maxAmount,
      });
      setOrders(res.data);
      setTotalCount(res.count || res.data.length);
    } catch (err) {
      setError(err.message || 'Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  }, [page, search, selectedProduct, minAmount, maxAmount]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleResetFilters = () => {
    setSearch('');
    setSelectedProduct('');
    setMinAmount('');
    setMaxAmount('');
    setPage(0);
  };

  const activeFilterCount = (selectedProduct ? 1 : 0) + (minAmount ? 1 : 0) + (maxAmount ? 1 : 0);

  // Columns definition
  const columns = [
    {
      key: 'order_no',
      label: 'Order #',
      render: (v, row) => (
        <button
          onClick={() => setSelectedOrder(row)}
          style={{ fontWeight: 600, color: 'var(--accent-primary)', textAlign: 'left', textDecoration: 'underline' }}
        >
          #{v}
        </button>
      ),
    },
    {
      key: 'user_id',
      label: 'Customer',
      render: (v) => {
        const u = usersMap[v];
        return (
          <div>
            <div style={{ fontWeight: 500 }}>{u?.name || v || '—'}</div>
            {u?.email && <div style={{ fontSize: 'var(--font-xs)', color: 'var(--text-muted)' }}>{u.email}</div>}
          </div>
        );
      },
    },
    {
      key: 'product_id',
      label: 'Product',
      render: (v) => {
        const p = productsMap[v];
        return (
          <div>
            <div style={{ fontWeight: 500 }}>{p?.productName || v || '—'}</div>
            {p?.simMode && <span className="badge badge-teal" style={{ fontSize: '10px' }}>{p.simMode}</span>}
          </div>
        );
      },
    },
    {
      key: 'amount',
      label: 'Amount',
      render: (v) => <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>${Number(v || 0).toFixed(2)}</span>,
    },
    {
      key: 'discount_amount',
      label: 'Discount',
      render: (v) => {
        const val = Number(v || 0);
        return val > 0 ? (
          <span className="badge badge-amber">${val.toFixed(2)}</span>
        ) : (
          <span style={{ color: 'var(--text-muted)' }}>—</span>
        );
      },
    },
    {
      key: 'order_date_time',
      label: 'Order Date',
      render: (v) => {
        try {
          return format(parseISO(v), 'MMM dd, yyyy HH:mm');
        } catch {
          return v || '—';
        }
      },
    },
    {
      key: 'actions',
      label: 'Action',
      render: (_, row) => (
        <button
          onClick={() => setSelectedOrder(row)}
          className="table-action-btn"
          title="View Details"
        >
          <Eye size={15} />
        </button>
      ),
    },
  ];

  // Quick KPIs for the page header
  const pageStats = useMemo(() => {
    const totalRev = orders.reduce((sum, o) => sum + (Number(o.amount) || 0), 0);
    const totalDisc = orders.reduce((sum, o) => sum + (Number(o.discount_amount) || 0), 0);
    return {
      pageRevenue: totalRev,
      pageDiscounts: totalDisc,
      avgAmount: orders.length > 0 ? totalRev / orders.length : 0,
    };
  }, [orders]);

  return (
    <div className="page-content animate-fade-in">
      <div className="page-header">
        <h1>Orders Directory</h1>
        <p>Browse, filter and inspect all customer purchase records.</p>
      </div>

      {/* KPI Cards Summary */}
      <div className="grid-kpi" style={{ marginBottom: 'var(--space-6)' }}>
        <KpiCard
          label="Total Orders Found"
          value={totalCount}
          icon={ShoppingCart}
          accentColor="var(--accent-primary)"
          accentBg="var(--accent-primary-muted)"
        />
        <KpiCard
          label="Page Revenue"
          value={pageStats.pageRevenue}
          formattedValue={(v) => `$${v.toFixed(2)}`}
          icon={DollarSign}
          accentColor="var(--accent-emerald)"
          accentBg="var(--accent-emerald-muted)"
        />
        <KpiCard
          label="Page Discounts"
          value={pageStats.pageDiscounts}
          formattedValue={(v) => `$${v.toFixed(2)}`}
          icon={Percent}
          accentColor="var(--accent-amber)"
          accentBg="var(--accent-amber-muted)"
        />
      </div>

      {/* Filter Controls */}
      <FilterBar
        search={search}
        onSearchChange={(val) => { setSearch(val); setPage(0); }}
        searchPlaceholder="Search order #, customer, product..."
        filters={[
          {
            key: 'product',
            label: 'All Products',
            value: selectedProduct,
            onChange: (val) => { setSelectedProduct(val); setPage(0); },
            icon: Package,
            options: productsList.map(p => ({ value: p.prod_id, label: p.productName || p.prod_id })),
          },
        ]}
        onReset={handleResetFilters}
        activeCount={activeFilterCount}
      />

      {/* Main Table */}
      {error ? (
        <ErrorState message={error} onRetry={loadOrders} />
      ) : loading ? (
        <Skeleton count={8} />
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <DataTable
            columns={columns}
            data={orders}
            page={page}
            totalCount={totalCount}
            pageSize={20}
            onPageChange={setPage}
            emptyMessage="No orders found matching your search criteria."
          />
        </div>
      )}

      {/* Order Detail Modal / Drawer */}
      {selectedOrder && (
        <div className="modal-overlay" onClick={() => setSelectedOrder(null)}>
          <div className="modal-content animate-scale-in" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Order #{selectedOrder.order_no}</h3>
              <button onClick={() => setSelectedOrder(null)}><X size={18} /></button>
            </div>
            <div className="modal-body">
              <div className="detail-row">
                <span className="detail-label">Order Number</span>
                <span className="detail-value">#{selectedOrder.order_no}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Customer</span>
                <span className="detail-value">{usersMap[selectedOrder.user_id]?.name || selectedOrder.user_id}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Product</span>
                <span className="detail-value">{productsMap[selectedOrder.product_id]?.productName || selectedOrder.product_id}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Amount Paid</span>
                <span className="detail-value" style={{ color: 'var(--accent-emerald)', fontWeight: 600 }}>
                  ${Number(selectedOrder.amount || 0).toFixed(2)}
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Discount Applied</span>
                <span className="detail-value">
                  ${Number(selectedOrder.discount_amount || 0).toFixed(2)}
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Order Timestamp</span>
                <span className="detail-value">
                  {selectedOrder.order_date_time ? format(parseISO(selectedOrder.order_date_time), 'PPPpp') : '—'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
