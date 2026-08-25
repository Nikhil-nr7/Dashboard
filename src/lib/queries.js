import { supabase } from './supabase';

// ─── Cache Layer ───────────────────────────────────────────────
const cache = new Map();
const CACHE_TTL = 60000; // 60 seconds

function getCached(key) {
  const entry = cache.get(key);
  if (entry && Date.now() - entry.ts < CACHE_TTL) return entry.data;
  return null;
}

function setCache(key, data) {
  cache.set(key, { data, ts: Date.now() });
}

export function clearCache() {
  cache.clear();
}

// ─── Orders ────────────────────────────────────────────────────

/** Fetch all orders (for dashboard aggregations). Deduplicates by order_no. */
export async function fetchAllOrders() {
  const cached = getCached('allOrders');
  if (cached) return cached;

  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .order('order_date_time', { ascending: false });

  if (error) throw error;

  // Deduplicate by order_no — keep first occurrence (most recent by sort)
  const seen = new Set();
  const unique = (data || []).filter(o => {
    if (seen.has(o.order_no)) return false;
    seen.add(o.order_no);
    return true;
  });

  setCache('allOrders', unique);
  return unique;
}

/** Fetch paginated orders for the Orders page */
export async function fetchOrders({ page = 0, pageSize = 20, search = '', dateFrom, dateTo, productId, minAmount, maxAmount } = {}) {
  let query = supabase
    .from('orders')
    .select('*', { count: 'exact' })
    .order('order_date_time', { ascending: false });

  if (search) {
    query = query.or(`order_no.ilike.%${search}%,user_id.ilike.%${search}%,product_id.ilike.%${search}%`);
  }
  if (dateFrom) query = query.gte('order_date_time', dateFrom);
  if (dateTo) query = query.lte('order_date_time', dateTo);
  if (productId) query = query.eq('product_id', productId);
  if (minAmount) query = query.gte('amount', Number(minAmount));
  if (maxAmount) query = query.lte('amount', Number(maxAmount));

  const from = page * pageSize;
  const to = from + pageSize - 1;
  query = query.range(from, to);

  const { data, error, count } = await query;
  if (error) throw error;

  // Deduplicate within the page
  const seen = new Set();
  const unique = (data || []).filter(o => {
    if (seen.has(o.order_no)) return false;
    seen.add(o.order_no);
    return true;
  });

  return { data: unique, count };
}

// ─── Users ─────────────────────────────────────────────────────

export async function fetchAllUsers() {
  const cached = getCached('allUsers');
  if (cached) return cached;

  const { data, error } = await supabase
    .from('users')
    .select('*')
    .order('created_dateTime', { ascending: false });

  if (error) throw error;
  setCache('allUsers', data || []);
  return data || [];
}

export async function fetchUsers({ page = 0, pageSize = 20, search = '', role, dateFrom, dateTo } = {}) {
  let query = supabase
    .from('users')
    .select('*', { count: 'exact' })
    .order('created_dateTime', { ascending: false });

  if (search) {
    query = query.or(`name.ilike.%${search}%,user_id.ilike.%${search}%,mobile.ilike.%${search}%`);
  }
  if (role) query = query.eq('user_role', role);
  if (dateFrom) query = query.gte('created_dateTime', dateFrom);
  if (dateTo) query = query.lte('created_dateTime', dateTo);

  const from = page * pageSize;
  const to = from + pageSize - 1;
  query = query.range(from, to);

  const { data, error, count } = await query;
  if (error) throw error;
  return { data: data || [], count };
}

// ─── Products ──────────────────────────────────────────────────

export async function fetchAllProducts() {
  const cached = getCached('allProducts');
  if (cached) return cached;

  const { data, error } = await supabase
    .from('products')
    .select('*');

  if (error) throw error;
  setCache('allProducts', data || []);
  return data || [];
}

export async function fetchProducts({ page = 0, pageSize = 20, search = '', simMode, minAmount, maxAmount, validity } = {}) {
  let query = supabase
    .from('products')
    .select('*', { count: 'exact' });

  if (search) {
    query = query.or(`productName.ilike.%${search}%,prod_id.ilike.%${search}%`);
  }
  if (simMode) query = query.eq('simMode', simMode);
  if (validity) query = query.eq('validity', validity);
  if (minAmount) query = query.gte('amount', Number(minAmount));
  if (maxAmount) query = query.lte('amount', Number(maxAmount));

  const from = page * pageSize;
  const to = from + pageSize - 1;
  query = query.range(from, to);

  const { data, error, count } = await query;
  if (error) throw error;
  return { data: data || [], count };
}

// ─── Destinations ──────────────────────────────────────────────

export async function fetchAllDestinations() {
  const cached = getCached('allDestinations');
  if (cached) return cached;

  const { data, error } = await supabase
    .from('destinations')
    .select('*');

  if (error) throw error;
  setCache('allDestinations', data || []);
  return data || [];
}

export async function fetchDestinations({ page = 0, pageSize = 20, search = '', isActive, destinationType } = {}) {
  let query = supabase
    .from('destinations')
    .select('*', { count: 'exact' });

  if (search) {
    query = query.or(`destination_name.ilike.%${search}%,destination_id.ilike.%${search}%`);
  }
  if (isActive !== undefined && isActive !== '') {
    query = query.eq('is_active', isActive === 'true' || isActive === true);
  }
  if (destinationType) query = query.eq('destination_type', destinationType);

  const from = page * pageSize;
  const to = from + pageSize - 1;
  query = query.range(from, to);

  const { data, error, count } = await query;
  if (error) throw error;
  return { data: data || [], count };
}
