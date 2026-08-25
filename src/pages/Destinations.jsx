import { useState, useEffect, useCallback } from 'react';
import { Globe, CheckCircle2, XCircle, LayoutGrid, List, Search, Eye, X } from 'lucide-react';
import { fetchDestinations } from '../lib/queries';
import DataTable from '../components/ui/DataTable';
import FilterBar from '../components/ui/FilterBar';
import KpiCard from '../components/ui/KpiCard';
import Skeleton from '../components/ui/Skeleton';
import ErrorState from '../components/ui/ErrorState';
import './Destinations.css';

export default function Destinations() {
  const [destinations, setDestinations] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'table'

  // Filters
  const [search, setSearch] = useState('');
  const [isActive, setIsActive] = useState('');
  const [destinationType, setDestinationType] = useState('');
  const [selectedDest, setSelectedDest] = useState(null);

  const loadDestinationsData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetchDestinations({
        page,
        pageSize: 24,
        search,
        isActive,
        destinationType,
      });
      setDestinations(res.data);
      setTotalCount(res.count || res.data.length);
    } catch (err) {
      setError(err.message || 'Failed to fetch global destinations');
    } finally {
      setLoading(false);
    }
  }, [page, search, isActive, destinationType]);

  useEffect(() => {
    loadDestinationsData();
  }, [loadDestinationsData]);

  const handleResetFilters = () => {
    setSearch('');
    setIsActive('');
    setDestinationType('');
    setPage(0);
  };

  const activeFilterCount = (isActive ? 1 : 0) + (destinationType ? 1 : 0);

  const columns = [
    {
      key: 'destination_name',
      label: 'Destination Country / Region',
      render: (v, row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {row.flag_path ? (
            <img
              src={row.flag_path}
              alt={v}
              className="table-dest-flag"
              onError={(e) => { e.target.style.display = 'none'; }}
            />
          ) : (
            <div className="table-dest-flag-placeholder">
              <Globe size={14} />
            </div>
          )}
          <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{v || row.destination_id}</span>
        </div>
      ),
    },
    {
      key: 'destination_type',
      label: 'Type',
      render: (v) => <span className="badge badge-sky">{v || 'Country'}</span>,
    },
    {
      key: 'is_active',
      label: 'Network Coverage',
      render: (v) =>
        v ? (
          <span className="badge badge-emerald"><CheckCircle2 size={12} /> Active</span>
        ) : (
          <span className="badge badge-rose"><XCircle size={12} /> Inactive</span>
        ),
    },
    {
      key: 'destination_id',
      label: 'ID',
      render: (v) => <span style={{ fontFamily: 'monospace', color: 'var(--text-muted)' }}>{v}</span>,
    },
    {
      key: 'actions',
      label: 'Inspect',
      render: (_, row) => (
        <button onClick={() => setSelectedDest(row)} className="table-action-btn">
          <Eye size={15} />
        </button>
      ),
    },
  ];

  return (
    <div className="page-content animate-fade-in">
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1>Global Network Destinations</h1>
          <p>Explore international roaming coverage, country destinations, and active network partner nodes.</p>
        </div>

        {/* View Switcher */}
        <div className="filter-pill-group">
          <button
            className={`filter-pill ${viewMode === 'grid' ? 'active' : ''}`}
            onClick={() => setViewMode('grid')}
          >
            <LayoutGrid size={15} style={{ display: 'inline', marginRight: 4 }} /> Cards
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
          label="Total Global Nodes"
          value={totalCount}
          icon={Globe}
          accentColor="var(--accent-sky)"
          accentBg="var(--accent-sky-muted)"
        />
        <KpiCard
          label="Active Networks"
          value={destinations.filter(d => d.is_active).length}
          sub={<span>Ready for immediate eSIM provisioning</span>}
          icon={CheckCircle2}
          accentColor="var(--accent-emerald)"
          accentBg="var(--accent-emerald-muted)"
        />
        <KpiCard
          label="Pending Activation"
          value={destinations.filter(d => !d.is_active).length}
          sub={<span>Under maintenance or carrier onboarding</span>}
          icon={XCircle}
          accentColor="var(--accent-rose)"
          accentBg="var(--accent-rose-muted)"
        />
      </div>

      {/* Filter Controls */}
      <FilterBar
        search={search}
        onSearchChange={(val) => { setSearch(val); setPage(0); }}
        searchPlaceholder="Search country or destination ID..."
        filters={[
          {
            key: 'status',
            label: 'All Coverage Status',
            value: isActive,
            onChange: (val) => { setIsActive(val); setPage(0); },
            icon: CheckCircle2,
            options: [
              { value: 'true', label: 'Active Coverage' },
              { value: 'false', label: 'Inactive' },
            ],
          },
        ]}
        onReset={handleResetFilters}
        activeCount={activeFilterCount}
      />

      {/* Grid or Table view */}
      {error ? (
        <ErrorState message={error} onRetry={loadDestinationsData} />
      ) : loading ? (
        <Skeleton count={8} />
      ) : viewMode === 'grid' ? (
        <div className="destinations-grid">
          {destinations.map((d) => (
            <div className="dest-card" key={d.destination_id} onClick={() => setSelectedDest(d)}>
              <div className="dest-card-header">
                {d.flag_path ? (
                  <img
                    src={d.flag_path}
                    alt={d.destination_name}
                    className="dest-flag-img"
                    onError={(e) => { e.target.style.display = 'none'; }}
                  />
                ) : (
                  <div className="dest-flag-placeholder">
                    <Globe size={20} />
                  </div>
                )}
                <span className={`badge ${d.is_active ? 'badge-emerald' : 'badge-rose'}`}>
                  {d.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>

              <h3 className="dest-card-name">{d.destination_name}</h3>
              <div className="dest-card-sub">
                <span>{d.destination_type || 'Country'}</span> • <span style={{ fontFamily: 'monospace' }}>{d.destination_id}</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <DataTable
            columns={columns}
            data={destinations}
            page={page}
            totalCount={totalCount}
            pageSize={24}
            onPageChange={setPage}
            emptyMessage="No destinations found matching filter criteria."
          />
        </div>
      )}

      {/* Modal Detail */}
      {selectedDest && (
        <div className="modal-overlay" onClick={() => setSelectedDest(null)}>
          <div className="modal-content animate-scale-in" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                {selectedDest.flag_path ? (
                  <img src={selectedDest.flag_path} alt={selectedDest.destination_name} style={{ width: 32, height: 24, borderRadius: 4, objectFit: 'cover' }} />
                ) : (
                  <Globe size={20} />
                )}
                <h3>{selectedDest.destination_name}</h3>
              </div>
              <button onClick={() => setSelectedDest(null)}><X size={18} /></button>
            </div>
            <div className="modal-body">
              <div className="detail-row">
                <span className="detail-label">Destination ID</span>
                <span className="detail-value">{selectedDest.destination_id}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Type</span>
                <span className="detail-value">{selectedDest.destination_type || 'Country'}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Network Status</span>
                <span className="detail-value">
                  {selectedDest.is_active ? (
                    <span className="badge badge-emerald">Active & Operational</span>
                  ) : (
                    <span className="badge badge-rose">Offline / Maintenance</span>
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
