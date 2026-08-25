import { useState, useEffect } from 'react';
import { Database, RefreshCw, CheckCircle2, Shield, Download, HardDrive, Key, Server } from 'lucide-react';
import { clearCache, fetchAllOrders, fetchAllUsers, fetchAllProducts, fetchAllDestinations } from '../lib/queries';
import Toast from '../components/ui/Toast';
import './Settings.css';

export default function Settings() {
  const [counts, setCounts] = useState({ orders: 0, users: 0, products: 0, destinations: 0 });
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://phyfbutwayvkwawpdtts.supabase.co';

  useEffect(() => {
    async function loadTableCounts() {
      try {
        setLoading(true);
        const [o, u, p, d] = await Promise.all([
          fetchAllOrders(),
          fetchAllUsers(),
          fetchAllProducts(),
          fetchAllDestinations(),
        ]);
        setCounts({ orders: o.length, users: u.length, products: p.length, destinations: d.length });
      } catch (err) {
        console.error('Failed to load table counts', err);
      } finally {
        setLoading(false);
      }
    }
    loadTableCounts();
  }, []);

  const handleClearCache = () => {
    clearCache();
    setToast({ title: 'Cache Cleared', message: 'Local query cache has been emptied successfully.', type: 'success' });
  };

  const handleExportCSV = async (tableName) => {
    try {
      let data = [];
      if (tableName === 'orders') data = await fetchAllOrders();
      else if (tableName === 'users') data = await fetchAllUsers();
      else if (tableName === 'products') data = await fetchAllProducts();
      else if (tableName === 'destinations') data = await fetchAllDestinations();

      if (!data.length) {
        setToast({ title: 'No Data', message: `No data found in ${tableName} table to export.`, type: 'info' });
        return;
      }

      const headers = Object.keys(data[0]);
      const csvRows = [
        headers.join(','),
        ...data.map(row => headers.map(h => JSON.stringify(row[h] ?? '')).join(','))
      ];

      const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${tableName}_export_${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);

      setToast({ title: 'Export Ready', message: `Exported ${data.length} records from ${tableName}.csv`, type: 'success' });
    } catch (err) {
      setToast({ title: 'Export Failed', message: err.message, type: 'error' });
    }
  };

  return (
    <div className="page-content animate-fade-in">
      <div className="page-header">
        <h1>System Settings & Management</h1>
        <p>Configure backend parameters, clear cache, check database metrics, and export data records.</p>
      </div>

      <div className="settings-grid">
        {/* Backend Connection */}
        <div className="card">
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Server className="text-muted" size={18} />
              <h3 className="card-title">Backend & Database Status</h3>
            </div>
            <span className="badge badge-emerald"><CheckCircle2 size={12} /> Connected</span>
          </div>
          <div className="settings-body">
            <div className="setting-item">
              <div>
                <div className="setting-label">Supabase URL</div>
                <div className="setting-desc">{supabaseUrl}</div>
              </div>
              <span className="badge badge-sky">REST API v1</span>
            </div>
            <div className="setting-item">
              <div>
                <div className="setting-label">Authentication Mode</div>
                <div className="setting-desc">Anonymous / Publishable API Key</div>
              </div>
              <span className="badge badge-indigo">Active</span>
            </div>
          </div>
        </div>

        {/* Database Record Counts */}
        <div className="card">
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Database className="text-muted" size={18} />
              <h3 className="card-title">Database Table Metrics</h3>
            </div>
            {loading && <RefreshCw size={14} className="animate-spin" />}
          </div>
          <div className="table-metrics-grid">
            <div className="metric-box">
              <div className="metric-box-val">{counts.orders}</div>
              <div className="metric-box-lbl">Orders</div>
            </div>
            <div className="metric-box">
              <div className="metric-box-val">{counts.users}</div>
              <div className="metric-box-lbl">Users</div>
            </div>
            <div className="metric-box">
              <div className="metric-box-val">{counts.products}</div>
              <div className="metric-box-lbl">Products</div>
            </div>
            <div className="metric-box">
              <div className="metric-box-val">{counts.destinations}</div>
              <div className="metric-box-lbl">Destinations</div>
            </div>
          </div>
        </div>

        {/* Performance & Cache */}
        <div className="card">
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <HardDrive className="text-muted" size={18} />
              <h3 className="card-title">Client Performance & Caching</h3>
            </div>
          </div>
          <div className="settings-body">
            <div className="setting-item">
              <div>
                <div className="setting-label">In-Memory Cache TTL</div>
                <div className="setting-desc">60 seconds automated data revalidation</div>
              </div>
              <button onClick={handleClearCache} className="action-btn-outline">
                <RefreshCw size={14} /> Clear Cache
              </button>
            </div>
          </div>
        </div>

        {/* Data Export Options */}
        <div className="card">
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Download className="text-muted" size={18} />
              <h3 className="card-title">Data Export Center</h3>
            </div>
          </div>
          <div className="export-btn-group">
            <button onClick={() => handleExportCSV('orders')} className="action-btn-primary">
              <Download size={14} /> Export Orders (.csv)
            </button>
            <button onClick={() => handleExportCSV('users')} className="action-btn-primary">
              <Download size={14} /> Export Users (.csv)
            </button>
            <button onClick={() => handleExportCSV('products')} className="action-btn-primary">
              <Download size={14} /> Export Products (.csv)
            </button>
            <button onClick={() => handleExportCSV('destinations')} className="action-btn-primary">
              <Download size={14} /> Export Destinations (.csv)
            </button>
          </div>
        </div>
      </div>

      {toast && (
        <Toast
          title={toast.title}
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
