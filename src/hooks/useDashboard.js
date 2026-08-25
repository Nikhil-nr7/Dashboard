import { useState, useEffect, useMemo } from 'react';
import { fetchAllOrders, fetchAllUsers, fetchAllProducts, fetchAllDestinations } from '../lib/queries';
import { subDays, parseISO, isAfter } from 'date-fns';

export default function useDashboard() {
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    try {
      setLoading(true);
      setError(null);
      const [o, u, p, d] = await Promise.all([
        fetchAllOrders(),
        fetchAllUsers(),
        fetchAllProducts(),
        fetchAllDestinations(),
      ]);
      setOrders(o);
      setUsers(u);
      setProducts(p);
      setDestinations(d);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const kpis = useMemo(() => {
    const totalRevenue = orders.reduce((sum, o) => sum + (Number(o.amount) || 0), 0);
    const totalOrders = orders.length;
    const totalUsers = users.length;
    const activeDestinations = destinations.filter(d => d.is_active).length;
    const totalProducts = products.length;
    const totalDiscounts = orders.reduce((sum, o) => sum + (Number(o.discount_amount) || 0), 0);

    // Monthly metrics
    const thirtyDaysAgo = subDays(new Date(), 30);
    const ordersThisMonth = orders.filter(o => {
      try { return isAfter(parseISO(o.order_date_time), thirtyDaysAgo); }
      catch { return false; }
    });
    const revenueThisMonth = ordersThisMonth.reduce((sum, o) => sum + (Number(o.amount) || 0), 0);
    const newUsersThisMonth = users.filter(u => {
      try { return isAfter(parseISO(u.created_dateTime), thirtyDaysAgo); }
      catch { return false; }
    });

    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    const avgProductPrice = products.length > 0
      ? products.reduce((s, p) => s + (Number(p.amount) || 0), 0) / products.length
      : 0;
    const discountRate = totalRevenue > 0 ? (totalDiscounts / (totalRevenue + totalDiscounts)) * 100 : 0;

    return {
      totalRevenue,
      totalOrders,
      totalUsers,
      activeDestinations,
      totalDestinations: destinations.length,
      totalProducts,
      totalDiscounts,
      ordersThisMonth: ordersThisMonth.length,
      revenueThisMonth,
      newUsersThisMonth: newUsersThisMonth.length,
      avgOrderValue,
      avgProductPrice,
      discountRate,
    };
  }, [orders, users, products, destinations]);

  // Build lookup maps for joining
  const userMap = useMemo(() => {
    const map = {};
    users.forEach(u => { map[u.user_id] = u; });
    return map;
  }, [users]);

  const productMap = useMemo(() => {
    const map = {};
    products.forEach(p => { map[p.prod_id] = p; });
    return map;
  }, [products]);

  return {
    orders, users, products, destinations,
    kpis, userMap, productMap,
    loading, error, reload: load,
  };
}
