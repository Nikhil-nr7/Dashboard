import { useState, useEffect, useMemo, useCallback } from 'react';
import { Users as UsersIcon, Shield, Calendar, Phone, Mail, UserCheck, Eye, X } from 'lucide-react';
import { fetchUsers, fetchAllOrders } from '../lib/queries';
import DataTable from '../components/ui/DataTable';
import FilterBar from '../components/ui/FilterBar';
import KpiCard from '../components/ui/KpiCard';
import Skeleton from '../components/ui/Skeleton';
import ErrorState from '../components/ui/ErrorState';
import { format, parseISO } from 'date-fns';
import './Users.css';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);

  // Orders summary per user
  const [userOrderStats, setUserOrderStats] = useState({});

  useEffect(() => {
    async function loadOrderStats() {
      try {
        const allOrders = await fetchAllOrders();
        const stats = {};
        allOrders.forEach(o => {
          if (!stats[o.user_id]) {
            stats[o.user_id] = { count: 0, totalSpent: 0 };
          }
          stats[o.user_id].count += 1;
          stats[o.user_id].totalSpent += Number(o.amount) || 0;
        });
        setUserOrderStats(stats);
      } catch (err) {
        console.error('Failed to load order stats for users', err);
      }
    }
    loadOrderStats();
  }, []);

  const loadUsersData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetchUsers({
        page,
        pageSize: 20,
        search,
        role: selectedRole,
      });
      setUsers(res.data);
      setTotalCount(res.count || res.data.length);
    } catch (err) {
      setError(err.message || 'Failed to fetch customer data');
    } finally {
      setLoading(false);
    }
  }, [page, search, selectedRole]);

  useEffect(() => {
    loadUsersData();
  }, [loadUsersData]);

  const handleResetFilters = () => {
    setSearch('');
    setSelectedRole('');
    setPage(0);
  };

  const columns = [
    {
      key: 'name',
      label: 'Customer Name',
      render: (v, row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="user-avatar">{v ? v.charAt(0).toUpperCase() : 'U'}</div>
          <div>
            <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{v || 'Anonymous'}</div>
            <div style={{ fontSize: 'var(--font-xs)', color: 'var(--text-muted)' }}>ID: {row.user_id}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'user_role',
      label: 'Role',
      render: (v) => (
        <span className={`badge ${v === 'admin' ? 'badge-rose' : 'badge-indigo'}`}>
          {v || 'Customer'}
        </span>
      ),
    },
    {
      key: 'mobile',
      label: 'Phone / Mobile',
      render: (v) => v ? <span style={{ fontFamily: 'monospace' }}>{v}</span> : <span style={{ color: 'var(--text-muted)' }}>—</span>,
    },
    {
      key: 'user_id',
      label: 'Orders / Spent',
      render: (v) => {
        const stat = userOrderStats[v];
        if (!stat) return <span style={{ color: 'var(--text-muted)' }}>0 orders</span>;
        return (
          <div>
            <span className="badge badge-teal">{stat.count} orders</span>
            <span style={{ marginLeft: 8, fontWeight: 600 }}>${stat.totalSpent.toFixed(2)}</span>
          </div>
        );
      },
    },
    {
      key: 'created_dateTime',
      label: 'Registered',
      render: (v) => {
        try {
          return format(parseISO(v), 'MMM dd, yyyy');
        } catch {
          return v || '—';
        }
      },
    },
    {
      key: 'actions',
      label: 'Profile',
      render: (_, row) => (
        <button
          onClick={() => setSelectedUser(row)}
          className="table-action-btn"
          title="View Customer Profile"
        >
          <Eye size={15} />
        </button>
      ),
    },
  ];

  return (
    <div className="page-content animate-fade-in">
      <div className="page-header">
        <h1>Customers Directory</h1>
        <p>Manage customer profiles, access tier, order history, and contact metadata.</p>
      </div>

      {/* KPI Header */}
      <div className="grid-kpi" style={{ marginBottom: 'var(--space-6)' }}>
        <KpiCard
          label="Total Registered Users"
          value={totalCount}
          icon={UsersIcon}
          accentColor="var(--accent-teal)"
          accentBg="var(--accent-teal-muted)"
        />
        <KpiCard
          label="Active Shoppers"
          value={Object.keys(userOrderStats).length}
          sub={<span>Customers with at least 1 order</span>}
          icon={UserCheck}
          accentColor="var(--accent-emerald)"
          accentBg="var(--accent-emerald-muted)"
        />
        <KpiCard
          label="Customer Roles"
          value={selectedRole ? 1 : 2}
          sub={<span>eSIM Customer & Admin tiers</span>}
          icon={Shield}
          accentColor="var(--accent-sky)"
          accentBg="var(--accent-sky-muted)"
        />
      </div>

      {/* Filter Controls */}
      <FilterBar
        search={search}
        onSearchChange={(val) => { setSearch(val); setPage(0); }}
        searchPlaceholder="Search customer by name, ID or mobile..."
        filters={[
          {
            key: 'role',
            label: 'All Roles',
            value: selectedRole,
            onChange: (val) => { setSelectedRole(val); setPage(0); },
            icon: Shield,
            options: [
              { value: 'eSIM Customer', label: 'eSIM Customer' },
              { value: 'admin', label: 'Admin' },
            ],
          },
        ]}
        onReset={handleResetFilters}
        activeCount={selectedRole ? 1 : 0}
      />

      {/* Users Data Table */}
      {error ? (
        <ErrorState message={error} onRetry={loadUsersData} />
      ) : loading ? (
        <Skeleton count={8} />
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <DataTable
            columns={columns}
            data={users}
            page={page}
            totalCount={totalCount}
            pageSize={20}
            onPageChange={setPage}
            emptyMessage="No customer records match your filter parameters."
          />
        </div>
      )}

      {/* Customer Profile Modal */}
      {selectedUser && (
        <div className="modal-overlay" onClick={() => setSelectedUser(null)}>
          <div className="modal-content animate-scale-in" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div className="user-avatar-lg">{selectedUser.name ? selectedUser.name.charAt(0).toUpperCase() : 'U'}</div>
                <div>
                  <h3 style={{ margin: 0 }}>{selectedUser.name || 'Anonymous User'}</h3>
                  <span className="badge badge-indigo">{selectedUser.user_role || 'eSIM Customer'}</span>
                </div>
              </div>
              <button onClick={() => setSelectedUser(null)}><X size={18} /></button>
            </div>
            <div className="modal-body">
              <div className="detail-row">
                <span className="detail-label">User ID</span>
                <span className="detail-value">{selectedUser.user_id}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Phone Number</span>
                <span className="detail-value">{selectedUser.mobile || 'Not provided'}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Total Orders Placed</span>
                <span className="detail-value" style={{ fontWeight: 600, color: 'var(--accent-teal)' }}>
                  {userOrderStats[selectedUser.user_id]?.count || 0} orders
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Total Lifetime Spend</span>
                <span className="detail-value" style={{ fontWeight: 600, color: 'var(--accent-emerald)' }}>
                  ${(userOrderStats[selectedUser.user_id]?.totalSpent || 0).toFixed(2)}
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Member Since</span>
                <span className="detail-value">
                  {selectedUser.created_dateTime ? format(parseISO(selectedUser.created_dateTime), 'PPP') : '—'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
