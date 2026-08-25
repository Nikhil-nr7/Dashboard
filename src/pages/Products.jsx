import { useState, useEffect, useMemo, useCallback } from 'react';
import { Package, Smartphone, DollarSign, Clock, LayoutGrid, List, Eye, X } from 'lucide-react';
import { fetchProducts, fetchAllOrders } from '../lib/queries';
import DataTable from '../components/ui/DataTable';
import FilterBar from '../components/ui/FilterBar';
import KpiCard from '../components/ui/KpiCard';
import Skeleton from '../components/ui/Skeleton';
import ErrorState from '../components/ui/ErrorState';
import './Products.css';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'table'

  // Filters
  const [search, setSearch] = useState('');
  const [simMode, setSimMode] = useState('');
  const [validity, setValidity] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Orders agg map per product
  const [productSalesMap, setProductSalesMap] = useState({});

  useEffect(() => {
    async function loadSalesMap() {
      try {
        const orders = await fetchAllOrders();
        const map = {};
        orders.forEach(o => {
          const pid = o.product_id;
          if (!map[pid]) map[pid] = { count: 0, revenue: 0 };
          map[pid].count += 1;
          map[pid].revenue += Number(o.amount) || 0;
        });
        setProductSalesMap(map);
      } catch (err) {
        console.error('Failed to load sales stats for products', err);
      }
    }
    loadSalesMap();
  }, []);

  const loadProductsData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetchProducts({
        page,
        pageSize: 20,
        search,
        simMode,
        validity,
      });
      setProducts(res.data);
      setTotalCount(res.count || res.data.length);
    } catch (err) {
      setError(err.message || 'Failed to fetch product catalog');
    } finally {
      setLoading(false);
    }
  }, [page, search, simMode, validity]);

  useEffect(() => {
    loadProductsData();
  }, [loadProductsData]);

  const handleResetFilters = () => {
    setSearch('');
    setSimMode('');
    setValidity('');
    setPage(0);
  };

  const activeFilterCount = (simMode ? 1 : 0) + (validity ? 1 : 0);

  const columns = [
    {
      key: 'productName',
      label: 'Product Plan Name',
      render: (v, row) => (
        <button
          onClick={() => setSelectedProduct(row)}
          style={{ fontWeight: 600, color: 'var(--text-primary)', textAlign: 'left' }}
        >
          {v || row.prod_id}
        </button>
      ),
    },
    {
      key: 'simMode',
      label: 'SIM Type',
      render: (v) => (
        <span className={`badge ${v === 'eSIM' ? 'badge-indigo' : 'badge-amber'}`}>
          {v || 'eSIM'}
        </span>
      ),
    },
    {
      key: 'validity',
      label: 'Validity',
      render: (v) => <span className="badge badge-sky">{v || 'Standard'}</span>,
    },
    {
      key: 'amount',
      label: 'Price',
      render: (v) => <span style={{ fontWeight: 600, color: 'var(--accent-emerald)' }}>${Number(v || 0).toFixed(2)}</span>,
    },
    {
      key: 'prod_id',
      label: 'Sales Volume',
      render: (v) => {
        const sales = productSalesMap[v];
        if (!sales) return <span style={{ color: 'var(--text-muted)' }}>0 sold</span>;
        return (
          <div>
            <span className="badge badge-teal">{sales.count} sold</span>
            <span style={{ marginLeft: 8, fontSize: 'var(--font-xs)', color: 'var(--text-secondary)' }}>
              (${sales.revenue.toFixed(2)})
            </span>
          </div>
        );
      },
    },
    {
      key: 'actions',
      label: 'Details',
      render: (_, row) => (
        <button onClick={() => setSelectedProduct(row)} className="table-action-btn">
          <Eye size={15} />
        </button>
      ),
    },
  ];

  return (
    <div className="page-content animate-fade-in">
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1>eSIM Product Catalog</h1>
          <p>Manage data packages, plan pricing, validity periods, and product sales analytics.</p>
        </div>

        {/* View Switcher */}
        <div className="filter-pill-group">
          <button
            className={`filter-pill ${viewMode === 'grid' ? 'active' : ''}`}
            onClick={() => setViewMode('grid')}
          >
            <LayoutGrid size={15} style={{ display: 'inline', marginRight: 4 }} /> Grid
          </button>
          <button
            className={`filter-pill ${viewMode === 'table' ? 'active' : ''}`}
            onClick={() => setViewMode('table')}
          >
            <List size={15} style={{ display: 'inline', marginRight: 4 }} /> Table
          </button>
        </div>
      </div>

      {/* KPI Header */}
      <div className="grid-kpi" style={{ marginBottom: 'var(--space-6)' }}>
        <KpiCard
          label="Total Products Available"
          value={totalCount}
          icon={Package}
          accentColor="var(--accent-amber)"
          accentBg="var(--accent-amber-muted)"
        />
        <KpiCard
          label="Active Packages Sold"
          value={Object.keys(productSalesMap).length}
          sub={<span>Plans purchased at least once</span>}
          icon={Smartphone}
          accentColor="var(--accent-primary)"
          accentBg="var(--accent-primary-muted)"
        />
        <KpiCard
          label="Average Plan Price"
          value={products.length > 0 ? products.reduce((sum, p) => sum + (Number(p.amount) || 0), 0) / products.length : 0}
          formattedValue={(v) => `$${v.toFixed(2)}`}
          icon={DollarSign}
          accentColor="var(--accent-emerald)"
          accentBg="var(--accent-emerald-muted)"
        />
      </div>

      {/* Filter Controls */}
      <FilterBar
        search={search}
        onSearchChange={(val) => { setSearch(val); setPage(0); }}
        searchPlaceholder="Search products by name or product ID..."
        filters={[
          {
            key: 'simMode',
            label: 'All SIM Types',
            value: simMode,
            onChange: (val) => { setSimMode(val); setPage(0); },
            icon: Smartphone,
            options: [
              { value: 'eSIM', label: 'eSIM' },
              { value: 'Physical SIM', label: 'Physical SIM' },
            ],
          },
        ]}
        onReset={handleResetFilters}
        activeCount={activeFilterCount}
      />

      {/* Products Display */}
      {error ? (
        <ErrorState message={error} onRetry={loadProductsData} />
      ) : loading ? (
        <Skeleton count={6} />
      ) : viewMode === 'grid' ? (
        <div className="products-grid">
          {products.map((p) => {
            const sales = productSalesMap[p.prod_id];
            return (
              <div className="product-card" key={p.prod_id} onClick={() => setSelectedProduct(p)}>
                <div className="product-card-badge">
                  <span className="badge badge-indigo">{p.simMode || 'eSIM'}</span>
                  {p.validity && <span className="badge badge-sky"><Clock size={11} /> {p.validity}</span>}
                </div>

                <h3 className="product-card-title">{p.productName || p.prod_id}</h3>
                <div className="product-card-price">${Number(p.amount || 0).toFixed(2)}</div>

                <div className="product-card-footer">
                  <span style={{ fontSize: 'var(--font-xs)', color: 'var(--text-muted)' }}>
                    ID: {p.prod_id}
                  </span>
                  {sales ? (
                    <span className="badge badge-teal">{sales.count} sold</span>
                  ) : (
                    <span className="badge badge-amber">New</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <DataTable
            columns={columns}
            data={products}
            page={page}
            totalCount={totalCount}
            pageSize={20}
            onPageChange={setPage}
            emptyMessage="No products found in catalog."
          />
        </div>
      )}

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div className="modal-overlay" onClick={() => setSelectedProduct(null)}>
          <div className="modal-content animate-scale-in" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{selectedProduct.productName || selectedProduct.prod_id}</h3>
              <button onClick={() => setSelectedProduct(null)}><X size={18} /></button>
            </div>
            <div className="modal-body">
              <div className="detail-row">
                <span className="detail-label">Product ID</span>
                <span className="detail-value">{selectedProduct.prod_id}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Plan Price</span>
                <span className="detail-value" style={{ color: 'var(--accent-emerald)', fontWeight: 700, fontSize: '16px' }}>
                  ${Number(selectedProduct.amount || 0).toFixed(2)}
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-label">SIM Format</span>
                <span className="detail-value">{selectedProduct.simMode || 'eSIM'}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Plan Validity</span>
                <span className="detail-value">{selectedProduct.validity || 'Standard'}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Total Units Sold</span>
                <span className="detail-value" style={{ fontWeight: 600, color: 'var(--accent-teal)' }}>
                  {productSalesMap[selectedProduct.prod_id]?.count || 0} orders
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Total Revenue Generated</span>
                <span className="detail-value" style={{ fontWeight: 600, color: 'var(--accent-primary)' }}>
                  ${(productSalesMap[selectedProduct.prod_id]?.revenue || 0).toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
